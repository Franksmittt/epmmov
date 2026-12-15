import { ActDefinition } from './timeline';

export const MANGA_BATTERY_DURATION = 18.0; // 0–14.50s manga drift surge + 14.50–18.00s real Power Plus 652 reveal
export const MANGA_BATTERY_FPS = 60;
export const MANGA_BATTERY_TOTAL_FRAMES = Math.round(MANGA_BATTERY_DURATION * MANGA_BATTERY_FPS);

export const MANGA_BATTERY_REFERENCE_URL =
  '/assets/aistudio/104aefc32c81515c81cefed1e438ea8d_720w_7ad6d6a9.mp4';

export const MANGA_BATTERY_PRODUCT_IMAGE_URL = '/assets/power_plus_652.png';

export const MANGA_BATTERY_ACTS: ActDefinition[] = [
  {
    id: 'mb-act-1',
    number: '01',
    title: 'Hilux Ink Canyon Drift',
    start: 0.0,
    end: 2.47,
    summary:
      'Opens on an extreme Dutch-angle seinen manga drift of a Toyota Hilux tearing sideways through a towering black-and-white inked city canyon, propelled by billowing inked tire smoke plumes, perspective asphalt speed-lines, and a rapid speed-ramp camera push.',
    cameraSpec: 'Low-angle Dutch roll (-6° to +2°) with exponential whip-zoom entrance and continuous drift push-in.',
    easingSpec: 'Snappy 4-frame speed-ramp entrance settling into slow-mo sideways drift velocity.',
    shapeSpec: 'Sumi-ink cel-shaded Hilux bodywork, billowing hand-inked smoke clouds, and tapered radial manga speed-lines.',
    audioSpec: '132 BPM dark drift phonk cowbell lead, distorted 808 sub-kicks, and screeching tire drift hiss.',
    swatches: [
      { name: 'Sumi Ink', hex: '#08090C' },
      { name: 'Manga Paper', hex: '#F2F2F2' },
      { name: 'Smoke Grey', hex: '#A1A1AA' },
      { name: 'Power Yellow', hex: '#F5D016' },
    ],
  },
  {
    id: 'mb-act-2',
    number: '02',
    title: 'Ford Ranger Wet-Neon Sprint',
    start: 2.47,
    end: 5.3,
    summary:
      'Matches the exact triple cut (2.47s → 3.30s → 4.03s): a Ford Ranger charges down a rain-slicked monochrome street canyon under blazing selective-color electric yellow & cyan vertical neon signs, cutting into a tight spinning-wheel water-spray punch-in before widening into wet-tarmac streaks.',
    cameraSpec: 'Three beat-synced tracking cuts (wide sprint → 1.58× wheel macro → tracking pull-back) with horizontal whip blur.',
    easingSpec: 'Hard phonk beat cuts with 3-frame directional motion-blur transitions and beat-pulsing neon reflection glow.',
    shapeSpec: 'Pure B&W manga ink streetscape pierced strictly by glowing electric yellow & cyan neon signage.',
    audioSpec: 'Aggressive double-time trap hi-hats, heavy snare cracks, and turbo diesel whoosh.',
    swatches: [
      { name: 'Neon Yellow', hex: '#F5D016' },
      { name: 'Electric Cyan', hex: '#22D3EE' },
      { name: 'Wet Tarmac', hex: '#0B0C10' },
      { name: 'Spray White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'mb-act-3',
    number: '03',
    title: 'Night Alley Head-On & Crimson Chase',
    start: 5.3,
    end: 9.73,
    summary:
      'Cuts at 5.30s into a menacing head-on Hilux roaring straight out of thick dark ink smoke with blinding white headlights and radial action lines; then whips at 7.17s into a midnight rear-3/4 chase lit by blazing selective crimson-red taillights reflecting vividly down wet asphalt.',
    cameraSpec: 'Head-on oncoming zoom rush (5.30s–7.17s) cutting to handheld chase-cam vibration (7.17s–9.73s).',
    easingSpec: 'Beat-synced bass-kick zoom punches paired with live billowing exhaust smoke and red tarmac glare.',
    shapeSpec: 'High-contrast pitch-black night ink shadows pierced by additive white headlights and crimson taillight bloom.',
    audioSpec: 'Pounding distorted 808 glides with crimson-beat sub drops and roaring exhaust swell.',
    swatches: [
      { name: 'Crimson Tail', hex: '#EF1D2B' },
      { name: 'Headlight White', hex: '#FFFFFF' },
      { name: 'Midnight Ink', hex: '#050608' },
      { name: 'Exhaust Grey', hex: '#71717A' },
    ],
  },
  {
    id: 'mb-act-4',
    number: '04',
    title: 'Under-Bonnet 652 High-Voltage Surge',
    start: 9.73,
    end: 12.53,
    summary:
      'Slams straight under the hood at 9.73s onto the manga-inked Power Plus 652 car battery mounted inside the 4x4 engine bay as live procedural electric-yellow 600 CCA lightning bolts crackle dynamically off both lead terminals with explosive radial action spikes.',
    cameraSpec: 'Tight engine-bay hero push-in with kinetic micro-shake on every electrical discharge.',
    easingSpec: 'High-voltage arc bursts pulsing in sync with the 132 BPM phonk kick & snare transients.',
    shapeSpec: 'Detailed sumi-ink engine bay & Power Plus 652 casing energized by multi-pass additive yellow-white lightning.',
    audioSpec: 'Crackling high-voltage electrical discharge arcs layered over pounding phonk bass.',
    swatches: [
      { name: 'Arc Yellow', hex: '#F5D016' },
      { name: 'Plasma White', hex: '#FFFFFF' },
      { name: 'Engine Ink', hex: '#090A0D' },
      { name: 'Steel Trim', hex: '#9CA3AF' },
    ],
  },
  {
    id: 'mb-act-5',
    number: '05',
    title: 'White-Outline Climax & Rapid-Fire Barrage',
    start: 12.53,
    end: 14.5,
    summary:
      'Unleashes six ultra-fast 0.26s rapid-fire flash cuts cycling across glowing white-ink contour outlines, sparking battery terminals, roaring headlights, crimson taillights, and neon water spray before slamming into the jet-black white-outlined Power Plus 652 × Ford Ranger climax and blinding manga white flash.',
    cameraSpec: 'Extreme rapid-fire 0.26s strobe-cut barrage building into a violent radial zoom-slam at 13.92s–14.50s.',
    easingSpec: 'Zero-decay hard cuts with 1-frame ink invert pops and exponential white speed-line convergence.',
    shapeSpec: 'Sin City × Initial D jet-black silhouettes outlined in razor-sharp glowing white ink with crimson & yellow streaks.',
    audioSpec: 'Rapid snare-roll riser and multi-hit electrical voltage bursts peaking into a sharp blackout drop.',
    swatches: [
      { name: 'Outline White', hex: '#FFFFFF' },
      { name: 'Crimson Streak', hex: '#EF1D2B' },
      { name: 'Voltage Yellow', hex: '#F5D016' },
      { name: 'Jet Ink', hex: '#040406' },
    ],
  },
  {
    id: 'mb-act-6',
    number: '06',
    title: 'Power Plus 652 Real Product Reveal',
    start: 14.5,
    end: MANGA_BATTERY_DURATION,
    summary:
      'Manga speed-lines snap open from the white flash straight into full living color — showcasing the actual Power Plus 652 car battery photo, Hilux/Ranger fitment, 70Ah · 600 CCA · 24 Months Warranty specs, bold R 1 950.00 pricing, and Call 010 109 6211 / WhatsApp Quote CTA.',
    cameraSpec: 'Clean obsidian automotive studio stage with crisp cubic-out packshot reveal and subtle golden rim light.',
    easingSpec: 'Exponential radial flash decay settling smoothly into staggered tabular spec & CTA hierarchy.',
    shapeSpec: 'Actual real-color Power Plus 652 PNG framed in a high-contrast studio gallery card with Power Plus Yellow accents.',
    audioSpec: 'Clean high-torque engine ignition spark resolving into a warm authoritative sub-bass power chord.',
    swatches: [
      { name: 'Power Plus Yellow', hex: '#F5D016' },
      { name: 'Obsidian Stage', hex: '#0A0B0D' },
      { name: 'Studio White', hex: '#FFFFFF' },
      { name: 'Slate Spec', hex: '#A1A1AA' },
    ],
  },
];

export interface MangaBatteryLayerFlags {
  mangaPlates: boolean;
  speedLines: boolean;
  electricArcsAndGlow: boolean;
  driftSmokeAndStreaks: boolean;
  mangaCallouts: boolean;
  productReveal: boolean;
}

export const DEFAULT_MANGA_BATTERY_LAYERS: MangaBatteryLayerFlags = {
  mangaPlates: true,
  speedLines: true,
  electricArcsAndGlow: true,
  driftSmokeAndStreaks: true,
  mangaCallouts: true,
  productReveal: true,
};

export interface MangaBatteryCustomCopy {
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
  crimsonHex: string;
}

export const DEFAULT_MANGA_BATTERY_COPY: MangaBatteryCustomCopy = {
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
  crimsonHex: '#EF1D2B',
};

export function getActiveMangaBatteryAct(timeSec: number): ActDefinition {
  const t = ((timeSec % MANGA_BATTERY_DURATION) + MANGA_BATTERY_DURATION) % MANGA_BATTERY_DURATION;
  for (let i = MANGA_BATTERY_ACTS.length - 1; i >= 0; i--) {
    if (t >= MANGA_BATTERY_ACTS[i].start) return MANGA_BATTERY_ACTS[i];
  }
  return MANGA_BATTERY_ACTS[0];
}
