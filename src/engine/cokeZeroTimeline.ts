import { ActDefinition, TARGET_FPS } from './timeline';

export const COKE_ZERO_DURATION = 15.0;
export const COKE_ZERO_TOTAL_FRAMES = Math.round(COKE_ZERO_DURATION * TARGET_FPS); // 900 frames @ 60fps

export interface CokeZeroLayerFlags {
  carbonationBubbles: boolean;
  grainOverlay: boolean;
  typography: boolean;
  accentGraphics: boolean;
  heroGlow: boolean;
}

export const DEFAULT_COKE_ZERO_LAYERS: CokeZeroLayerFlags = {
  carbonationBubbles: true,
  grainOverlay: true,
  typography: true,
  accentGraphics: true,
  heroGlow: true,
};

export interface CokeZeroCustomCopy {
  hookWord1: string;
  hookWord2: string;
  hookWord3: string;
  splitTopLabel: string;
  splitBottomLabel: string;
  bandHeadline: string;
  triptychHeadline: string;
  heroTitle: string;
  heroSubtitle: string;
  outroBrand: string;
  outroProduct: string;
  outroTagline: string;
}

export const DEFAULT_COKE_ZERO_COPY: CokeZeroCustomCopy = {
  hookWord1: '11:47 PM.',
  hookWord2: 'CRAVING COLA?',
  hookWord3: 'ZERO BUZZ.',
  splitTopLabel: '0g SUGAR',
  splitBottomLabel: '0mg CAFFEINE',
  bandHeadline: '100% ICONIC TASTE',
  triptychHeadline: 'ENJOY THE NIGHT.',
  heroTitle: 'ZERO SUGAR',
  heroSubtitle: 'ZERO CAFFEINE',
  outroBrand: 'COCA-COLA',
  outroProduct: 'ZERO SUGAR · ZERO CAFFEINE',
  outroTagline: 'ZERO WORRIES. ENJOY THE NIGHT.',
};

const COKE_SWATCHES = [
  { name: 'Obsidian Matte', hex: '#09090B' },
  { name: 'Champagne Gold', hex: '#D8B25C' },
  { name: 'Coca-Cola Crimson', hex: '#E61D2B' },
  { name: 'Crisp Ice White', hex: '#FAF8F4' },
];

export const COKE_ZERO_ACTS: ActDefinition[] = [
  {
    id: 'act-1',
    number: '01',
    title: 'Midnight Stomp & Tab Pop',
    start: 0.0,
    end: 1.88,
    summary:
      '128 BPM obsidian stomp hook ("11:47 PM. / CRAVING COLA? / ZERO BUZZ.") cracking directly into a high-speed champagne-gold pull-tab mist burst.',
    cameraSpec: '1.16× → 1.00× beat punch + 1.24× macro tab-pop snap',
    easingSpec: 'easeOutExpo rapid downbeat lock (0.46s beat intervals)',
    shapeSpec: 'Symmetrical crimson/gold hairline frame + 42 live CO2 bubbles',
    audioSpec: '3 pitched stomp hits -> metallic aluminum tab crack + CO2 hiss',
    swatches: COKE_SWATCHES,
  },
  {
    id: 'act-2',
    number: '02',
    title: 'Dual-Zero 50/50 Split',
    start: 1.88,
    end: 4.22,
    summary:
      'Opposing diagonal corner arrows bracket a razor 50/50 horizontal split with rolling odometer counters locking onto 0g SUGAR and 0mg CAFFEINE.',
    cameraSpec: 'Vertical shutter bloom opening opposing macro ice & splash plates',
    easingSpec: 'cubic-bezier(0.16, 1, 0.3, 1) aperture + easeOutExpo roll to 0',
    shapeSpec: '50/50 split box with diagonal gold/crimson corner arrows (→ ←)',
    audioSpec: '128 BPM midnight kick/hat pulse + dual crystal ice clinks',
    swatches: COKE_SWATCHES,
  },
  {
    id: 'act-3',
    number: '03',
    title: 'Fizz Splash & Center-Band Slice',
    start: 4.22,
    end: 6.56,
    summary:
      'Full-bleed sparkling cola splash sliced across the center 50% band by extreme macro golden ice texture and a flowing champagne-gold contour ribbon.',
    cameraSpec: '1.03× → 1.12× splash push + lateral macro ice parallax strip',
    easingSpec: 'cubic-bezier(0.16, 1, 0.3, 1) horizontal center-band punch-in',
    shapeSpec: '25%–75% horizontal band mask + animated champagne-gold sine wave',
    audioSpec: 'Bandpass sweep transition + soft CO2 fizz layer + ice clink',
    swatches: COKE_SWATCHES,
  },
  {
    id: 'act-4',
    number: '04',
    title: '3-Panel Midnight Triptych',
    start: 6.56,
    end: 8.91,
    summary:
      'Three stacked late-night cinema strips counter-panning in sync over obsidian-gold hairlines, positioning the drink for effortless evening relaxation.',
    cameraSpec: 'Alternating ±4% horizontal counter-pans across 3 evening plates',
    easingSpec: 'Staggered 80ms cubic-bezier(0.16, 1, 0.3, 1) horizontal curtain reveal',
    shapeSpec: '3 equal horizontal cinema bars separated by gold matte hairlines',
    audioSpec: 'Steady 128 BPM house-pop sub-pulse leading into 2-frame gold flash',
    swatches: COKE_SWATCHES,
  },
  {
    id: 'act-5',
    number: '05',
    title: '3.6× Macro Hero Can Slam',
    start: 8.91,
    end: 10.78,
    summary:
      'Oversized 3.6× macro slam snaps onto the frosted matte-black, metallic-gold & crimson can on wet basalt stone with specular sweep and cold chill mist.',
    cameraSpec: '3.4× → 1.02× explosive macro slam + continuous 4% drift',
    easingSpec: 'easeOutExpo impact slam + easeInOutCubic diagonal metallic sheen',
    shapeSpec: 'Radial gold-crimson chill glow + diagonal specular light sweep',
    audioSpec: 'Deep sub-bass hero slam (170Hz → 36Hz) + high crystal ice chime',
    swatches: COKE_SWATCHES,
  },
  {
    id: 'act-6',
    number: '06',
    title: '7-Blade Wipe → Zero Proof Bento',
    start: 10.78,
    end: 12.66,
    summary:
      '7 symmetrical center-out obsidian, crimson & gold blades sweep open a 3-pillar elastic bento wall spotlighting 0 CALORIES, 0g SUGAR, and 0mg CAFFEINE.',
    cameraSpec: 'Center-out 7-blade reveal -> dynamic weight shift across 3 tiles',
    easingSpec: 'easeOutCubic center-out blade sweep + crisp tile focus lock',
    shapeSpec: '7 alternating vertical blades + 3-tile responsive bento (9:16 & 16:9)',
    audioSpec: 'Wide 520Hz → 2600Hz sweeping blade whoosh + downbeat groove',
    swatches: COKE_SWATCHES,
  },
  {
    id: 'act-7',
    number: '07',
    title: 'Obsidian & Gold Evening Sign-Off',
    start: 12.66,
    end: 15.0,
    summary:
      'Matte obsidian curtain parts to reveal the chilled hero can, luminous gold wave ribbon, iconic crimson rule, and evening sign-off lockup.',
    cameraSpec: '1.06× → 1.00× serene evening settle + smooth loop fade',
    easingSpec: 'cubic-bezier(0.16, 1, 0.3, 1) dual ribbon draw + 18px serif rise',
    shapeSpec: 'Dual gold/crimson contour waves + Playfair italic wordmark lockup',
    audioSpec: 'Silky evening Fmaj9 synth chord resolve + final crystal chime',
    swatches: COKE_SWATCHES,
  },
];

export function getActiveCokeZeroAct(timeSec: number): ActDefinition {
  const t = ((timeSec % COKE_ZERO_DURATION) + COKE_ZERO_DURATION) % COKE_ZERO_DURATION;
  for (let i = COKE_ZERO_ACTS.length - 1; i >= 0; i--) {
    if (t >= COKE_ZERO_ACTS[i].start) return COKE_ZERO_ACTS[i];
  }
  return COKE_ZERO_ACTS[0];
}
