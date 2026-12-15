import { ActDefinition } from './timeline';

export const COKE_NOIR_DURATION = 12.75; // Exact 306 frames @ 24fps (765 @ 60fps)
export const COKE_NOIR_FPS = 60;
export const COKE_NOIR_TOTAL_FRAMES = Math.round(COKE_NOIR_DURATION * COKE_NOIR_FPS); // 765
export const COKE_NOIR_REFERENCE_URL =
  '/assets/aistudio/78a059113ae889ecbf3b2e726b155609_7516f68f.mp4';

export interface CokeNoirLayerFlags {
  bgVaultAndRays: boolean;
  spyCharacter: boolean;
  heroCansAndProps: boolean;
  comicFxAndSparkles: boolean;
  brandWatermarkAndType: boolean;
}

export const DEFAULT_COKE_NOIR_LAYERS: CokeNoirLayerFlags = {
  bgVaultAndRays: true,
  spyCharacter: true,
  heroCansAndProps: true,
  comicFxAndSparkles: true,
  brandWatermarkAndType: true,
};

export interface CokeNoirCustomCopy {
  openerLine1: string;
  openerLine2: string;
  endPrefix: string;
  endHighlight: string;
  endSuffix: string;
  hashtag: string;
  subBrand: string;
  legalLine: string;
  redHex: string;
  blackHex: string;
  whiteHex: string;
}

export const DEFAULT_COKE_NOIR_COPY: CokeNoirCustomCopy = {
  openerLine1: 'REAL',
  openerLine2: 'MAGIC',
  endPrefix: 'Best',
  endHighlight: 'Coke',
  endSuffix: 'Ever?',
  hashtag: '#TakeATaste',
  subBrand: 'ZERO SUGAR',
  legalLine: '®/TM Coca-Cola Ltd, all used under license.',
  redHex: '#E20014',
  blackHex: '#080807',
  whiteHex: '#FAF9F6',
};

export const COKE_NOIR_ACTS: ActDefinition[] = [
  {
    id: 'cn-act-1',
    number: '01',
    title: 'REAL MAGIC™ Red-Ink Door & Swipe',
    start: 0.0,
    end: 1.125,
    summary:
      'Opens on pitch charcoal black with hand-drawn 12fps boiling red-ink lines framing an oval cartouche housing bold tilted REAL MAGIC™ typography before a dark red-outlined vault door with a glowing recessed handle swings across the lens.',
    cameraSpec: 'Static 9:16 720×1280 frame wiped right-to-left by a foreground silhouetted door.',
    easingSpec: 'Cubic ease-in-out horizontal door swipe (0.62s–1.12s) with 12fps cel-line boil.',
    shapeSpec: 'Hand-drawn wobbly red-ink oval cartouche, horizontal border rules, gloved edge fingers & rounded-rect handle.',
    audioSpec: 'Low mysterious noir room drone + subtle stealth door creak.',
    swatches: [
      { name: 'Noir Black', hex: '#080807' },
      { name: 'Crimson Ink', hex: '#E20014' },
      { name: 'Paper White', hex: '#FAF9F6' },
    ],
  },
  {
    id: 'cn-act-2',
    number: '02',
    title: 'Vault Doors, Catwalk Zoom & Boot Dolly',
    start: 1.125,
    end: 3.25,
    summary:
      'Massive twin red-edged blast doors slide apart revealing wireframe bottling tanks, four foreground red bottle silhouettes, and our white-trenchcoat fedora spy on the catwalk—zooming rapidly into a spaghetti-western low-angle push between her red boots toward a glowing can.',
    cameraSpec: 'Rapid 1×→4.35× catwalk push-in cutting to a steady 1×→2.38× low-angle dolly between boots.',
    easingSpec: 'Cubic ease-out door split (1.13s–1.44s) → quadratic zoom acceleration → smooth cubic boot push.',
    shapeSpec: 'Twin wireframe factory vats, 4 contour bottle silhouettes, rear-view fedora spy & giant low-angle boots.',
    audioSpec: 'Heavy hydraulic vault groan + echoing metallic clank (1.48s) → hushed tiptoe footsteps.',
    swatches: [
      { name: 'Noir Black', hex: '#080807' },
      { name: 'Crimson Ink', hex: '#E20014' },
      { name: 'Paper White', hex: '#FAF9F6' },
    ],
  },
  {
    id: 'cn-act-3',
    number: '03',
    title: '9-Ray Sunburst & Hero Can Push-In',
    start: 3.25,
    end: 5.083,
    summary:
      'Explosive graphic cut as nine asymmetrical crimson sunburst beams and crisp white highlight rays erupt behind a colossal worm’s-eye Coca-Cola Zero Sugar can adorned with black Spencerian script, animated condensation arcs, and twinkling 4-point sparkles.',
    cameraSpec: 'Slow majestic push-in scaling the hero can from 315px to 515px with increasing upward perspective taper.',
    easingSpec: 'Exponential sunburst snap (0.28s) + cubic push-in with subtle harmonic ray breathing.',
    shapeSpec: 'Worm’s-eye tapered red can, exact 13-loop black Spencerian script, 9 red wedges & 4-point sparkles.',
    audioSpec: 'Heavenly harmonic choir pad swell (Dm9→Fmaj7) accented by delicate fizz chimes.',
    swatches: [
      { name: 'Crimson Ink', hex: '#E20014' },
      { name: 'Noir Black', hex: '#080807' },
      { name: 'Paper White', hex: '#FAF9F6' },
    ],
  },
  {
    id: 'cn-act-4',
    number: '04',
    title: 'Spotlight Suitcase, Zipper Eyes & Hand Slap',
    start: 5.083,
    end: 6.75,
    summary:
      'Under a conical crimson spotlight, the spy slams her red heist suitcase down with a squash-and-stretch bounce and impact stars. A diagonal close-up unzips to reveal sneaky eyes and a toothy grin before a giant five-fingered red hand slaps straight into the camera lens.',
    cameraSpec: 'Static spotlight drop → 21°-tilted macro zipper close-up → 0.28×→3.6× full-frame hand wipe.',
    easingSpec: 'Damped spring bounce on suitcase impact + quadratic lunge acceleration into crimson wipe.',
    shapeSpec: 'Doctor’s valise with black Dynamic Ribbon, jagged diagonal zipper teeth, sly cartoon eyes & 5-fingered hand.',
    audioSpec: 'Heavy suitcase thud launching a 124 BPM funky spy bassline & breakbeat → zipper trill → lens slap.',
    swatches: [
      { name: 'Crimson Ink', hex: '#E20014' },
      { name: 'Spotlight Wine', hex: '#590009' },
      { name: 'Paper White', hex: '#FAF9F6' },
    ],
  },
  {
    id: 'cn-act-5',
    number: '05',
    title: '3-Cut Iron Chains & Bottle-Cap Padlock',
    start: 6.75,
    end: 8.667,
    summary:
      'Rapid-fire 3-cut heist montage: a clenched fist yanks heavy iron links, horizontal chains snap taut with speed streaks and stars, and a white-cuffed forearm whips a massive chain downward before twin hands slam a giant padlock bearing a 21-tooth bottle-cap keyhole shut.',
    cameraSpec: 'Hyper-kinetic 0.33s–0.50s rhythmic montage cuts into an extreme close-up lock recoil.',
    easingSpec: 'Exponential chain zip + damped metallic recoil on padlock latch snap at 8.18s.',
    shapeSpec: 'Alternating flat/edge comic iron chain links, motion-smear arcs & 21-tooth serrated bottle-cap padlock.',
    audioSpec: 'Metallic chain whips & clinks peaking in a massive heavy iron padlock CLANK-CLICK at 8.48s.',
    swatches: [
      { name: 'Crimson Ink', hex: '#E20014' },
      { name: 'Deep Vault Red', hex: '#9B000E' },
      { name: 'Noir Black', hex: '#080807' },
    ],
  },
  {
    id: 'cn-act-6',
    number: '06',
    title: 'Chained Triumph → Unlocked Plot Twist',
    start: 8.667,
    end: 11.167,
    summary:
      'Hands proudly on her hips, the spy admires her colossal chained-and-padlocked decoy can—until the camera smoothly pulls back and pans right to reveal a second, completely unlocked, sparkling Coca-Cola Zero Sugar can right beside it, making her clutch her fedora in comic shock.',
    cameraSpec: 'Smooth cubic pull-back (1.04×→0.72×) and rightward pan revealing the dual-can punchline.',
    easingSpec: 'Cubic ease-in-out reveal pan (9.82s–10.50s) + instant 3-pose character reaction switch.',
    shapeSpec: '5-band chained silo can, dual crimson spotlights, unlocked sparkling hero can & 3 spy reaction poses.',
    audioSpec: 'Triumphant brass horn stab riding the spy groove → comic descending realization slide at 10.48s.',
    swatches: [
      { name: 'Crimson Ink', hex: '#E20014' },
      { name: 'Noir Black', hex: '#080807' },
      { name: 'Paper White', hex: '#FAF9F6' },
    ],
  },
  {
    id: 'cn-act-7',
    number: '07',
    title: 'Best Coke Ever? / #TakeATaste Endcard',
    start: 11.167,
    end: 12.75,
    summary:
      'Hard cut to pitch black leaving the locked Coca-Cola Zero Sugar watermark for 3 crisp frames before Best Coke Ever? (with crimson italic serif Coke) and #TakeATaste snap into dead-center silence.',
    cameraSpec: 'Dead-still 9:16 pitch-black endcard with locked bottom watermark.',
    easingSpec: '3-frame black breath → crisp 0.12s cubic fade-snap → full silent hold.',
    shapeSpec: 'Mixed heavy sans + italic crimson serif headline, #TakeATaste tag, Spencerian logo & micro legal.',
    audioSpec: 'Complete punchline silence (0.000 RMS) matching the reference ending.',
    swatches: [
      { name: 'Noir Black', hex: '#080807' },
      { name: 'Crimson Ink', hex: '#E20014' },
      { name: 'Paper White', hex: '#FAF9F6' },
    ],
  },
];

export function getActiveCokeNoirAct(time: number): ActDefinition {
  const t = ((time % COKE_NOIR_DURATION) + COKE_NOIR_DURATION) % COKE_NOIR_DURATION;
  for (let i = COKE_NOIR_ACTS.length - 1; i >= 0; i--) {
    if (t >= COKE_NOIR_ACTS[i].start) return COKE_NOIR_ACTS[i];
  }
  return COKE_NOIR_ACTS[0];
}
