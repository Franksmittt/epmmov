import { ActDefinition } from './timeline';

/**
 * Project 32 — "Alberton Tyre Clinic: 6 Signs You Need To Visit Us"
 * Clean dark-studio 4:5 commercial (15.00s / 900 frames @ 60fps):
 * - Solid almost-black (#0B0B0D) background with zero behind-card text
 * - Strictly 6 unique real 1856×2304 tyre-warning photographs (zero duplicates, zero extra blue/red cards)
 * - Slightly rounded corners on all photos & cards
 * - Unobstructed images with crisp numbered headings placed cleanly below each photo (no subtext)
 * - High-contrast Alberton Tyre Clinic visit & contact card finale
 */
export const ATC_SIGNS_FPS = 60;
export const ATC_SIGNS_TOTAL_FRAMES = 900;
export const ATC_SIGNS_DURATION = ATC_SIGNS_TOTAL_FRAMES / ATC_SIGNS_FPS; // 15.00s

export interface AtcSignAsset {
  id: 'cracks' | 'bulge' | 'wear-bar' | 'uneven' | 'screw' | 'valve';
  number: string;
  src: string;
  defaultHeading: string;
  focusY: number;
}

export const ATC_SIGN_ASSETS: AtcSignAsset[] = [
  {
    id: 'cracks',
    number: '01',
    src: '/assets/atc/signs/cracks.jpg',
    defaultHeading: 'SIDEWALL CRACKS',
    focusY: 0.48,
  },
  {
    id: 'bulge',
    number: '02',
    src: '/assets/atc/signs/bulge.jpg',
    defaultHeading: 'SIDEWALL BULGE',
    focusY: 0.42,
  },
  {
    id: 'wear-bar',
    number: '03',
    src: '/assets/atc/signs/wear-bar.jpg',
    defaultHeading: 'WORN TO THE BARS',
    focusY: 0.52,
  },
  {
    id: 'uneven',
    number: '04',
    src: '/assets/atc/signs/uneven.jpg',
    defaultHeading: 'UNEVEN EDGE WEAR',
    focusY: 0.5,
  },
  {
    id: 'screw',
    number: '05',
    src: '/assets/atc/signs/screw.jpg',
    defaultHeading: 'BOLT IN TREAD',
    focusY: 0.46,
  },
  {
    id: 'valve',
    number: '06',
    src: '/assets/atc/signs/valve.jpg',
    defaultHeading: 'PERISHED VALVE',
    focusY: 0.44,
  },
];

export interface AtcSignsLayerFlags {
  cornerChrome: boolean;
  galleryGridRows: boolean;
  signHeadings: boolean;
  subtleCardBorder: boolean;
}

export const DEFAULT_ATC_SIGNS_LAYERS: AtcSignsLayerFlags = {
  cornerChrome: true,
  galleryGridRows: true,
  signHeadings: true,
  subtleCardBorder: true,
};

export interface AtcSignsCustomCopy {
  brandWordmark: string;
  topRightTag: string;
  footerLeft: string;
  footerCenter: string;
  footerRight: string;
  openerNumber: string;
  openerSubtitle: string;
  sign1Title: string;
  sign2Title: string;
  sign3Title: string;
  sign4Title: string;
  sign5Title: string;
  sign6Title: string;
  addressLine: string;
  phoneLine: string;
  websiteLine: string;
  ctaLine: string;
}

export const DEFAULT_ATC_SIGNS_COPY: AtcSignsCustomCopy = {
  brandWordmark: 'ATC',
  topRightTag: '6 SIGNS',
  footerLeft: 'ALBERTON',
  footerCenter: 'TYRE CLINIC',
  footerRight: 'FREE CHECK',
  openerNumber: '6',
  openerSubtitle: 'SIGNS TO VISIT US',
  sign1Title: 'SIDEWALL CRACKS',
  sign2Title: 'SIDEWALL BULGE',
  sign3Title: 'WORN TO THE BARS',
  sign4Title: 'UNEVEN EDGE WEAR',
  sign5Title: 'BOLT IN TREAD',
  sign6Title: 'PERISHED VALVE',
  addressLine: '26 St Columb St · New Redruth',
  phoneLine: '011 907 8495 · WA 081 884 9807',
  websiteLine: 'albertontyreclinic.co.za',
  ctaLine: 'FREE 6-POINT SAFETY CHECK',
};

export const ATC_SIGNS_ACTS: ActDefinition[] = [
  {
    id: 'atc-act-1',
    number: '01',
    title: '6-Card Grid Converge → "6 SIGNS"',
    start: 0.0,
    end: 2.08,
    summary:
      '0.00–2.08s · Opens cleanly on solid almost-black (#0B0B0D) with a balanced 3×2 grid of all 6 unique rounded tyre photos (no center card, tight margins), then all 6 cards glide together and merge into the white "6 SIGNS TO VISIT US" hero card.',
    cameraSpec: 'All 6 photo cards converge radially from 3×2 grid (212×290) into a single bold 548×672 hero card',
    easingSpec: 'easeInOutQuint staggered card convergence (0.42–1.18s) + crisp 1 → 6 numeral lock-in',
    shapeSpec: 'Balanced 3×2 6-card grid (16px gutters, 26px outer margins) morphing into 20px rounded hero card',
    audioSpec: 'Crisp minimalist percussive kick + airy sub-swell synced to the 2.45× zoom',
    swatches: [
      { name: 'Almost Black', hex: '#0B0B0D' },
      { name: 'Card White', hex: '#FFFFFF' },
      { name: 'Signal Red', hex: '#FA120B' },
      { name: 'Frame Hairline', hex: '#2A2B30' },
    ],
  },
  {
    id: 'atc-act-2',
    number: '02',
    title: 'Signs 01 & 02: Cracks & Bulge',
    start: 2.08,
    end: 5.32,
    summary:
      '2.08–5.32s · Whip-slides unobstructed rounded-corner close-ups of perished sidewall cracks (cracks.jpg) and a dangerous sidewall bulge (bulge.jpg) with crisp numbered headings seated cleanly below each image.',
    cameraSpec: 'Horizontal whip-pan carousel entry into locked hero photo plate with gentle 1.04× breathing drift',
    easingSpec: 'easeInOutQuint whip-slide transitions (0.36s) + synchronized heading lock below each frame',
    shapeSpec: '18px rounded-corner 4:5 portrait photos with crisp 1px edge hairline & below-frame headings only',
    audioSpec: 'Taut filtered air-whips on card swaps + crisp mechanical snap on each sign lock',
    swatches: [
      { name: 'Almost Black', hex: '#0B0B0D' },
      { name: 'Heading White', hex: '#F5F5F7' },
      { name: 'Index Red', hex: '#FA120B' },
      { name: 'Tread Charcoal', hex: '#1F2024' },
    ],
  },
  {
    id: 'atc-act-3',
    number: '03',
    title: 'Signs 03 & 04: Worn Bars & Uneven Edge',
    start: 5.32,
    end: 8.56,
    summary:
      '5.32–8.56s · Whip-slides tread worn flush to the wear bars (wear-bar.jpg) and inner-edge alignment scrub (uneven.jpg) cleanly centered on solid #0B0B0D with bold headings below each image.',
    cameraSpec: 'Coordinated horizontal carousel whips with generous dark studio margin on all four sides',
    easingSpec: 'easeInOutQuint card slides + subtle Ken Burns zoom preserving the focal tread grooves',
    shapeSpec: 'Unobstructed inspection photography framed cleanly with 18px rounded corners',
    audioSpec: 'Rhythmic 120 BPM minimalist rim clicks + warm low-mid pulse per diagnostic card',
    swatches: [
      { name: 'Almost Black', hex: '#0B0B0D' },
      { name: 'Tread Rubber', hex: '#26282B' },
      { name: 'Heading White', hex: '#F5F5F7' },
      { name: 'Signal Red', hex: '#FA120B' },
    ],
  },
  {
    id: 'atc-act-4',
    number: '04',
    title: 'Signs 05 & 06: Bolt & Perished Valve',
    start: 8.56,
    end: 11.8,
    summary:
      '8.56–11.80s · Showcases the hex-head bolt embedded in a tread groove (screw.jpg) and the split rubber valve stem (valve.jpg) cleanly unobstructed with "05 BOLT IN TREAD" and "06 PERISHED VALVE" below each photo.',
    cameraSpec: 'Crisp carousel whip swaps locking dead center on solid almost-black canvas',
    easingSpec: 'easeInOutQuint slide-in + smooth photographic breathing settle',
    shapeSpec: 'Rounded-corner macro inspection photography paired with crisp grotesque Swiss headings',
    audioSpec: 'Sharp metallic click accent on bolt plate + clean air-hiss micro-whoosh on valve swap',
    swatches: [
      { name: 'Almost Black', hex: '#0B0B0D' },
      { name: 'Steel Bolt', hex: '#B7BDC4' },
      { name: 'Signal Red', hex: '#FA120B' },
      { name: 'Heading White', hex: '#F5F5F7' },
    ],
  },
  {
    id: 'atc-act-5',
    number: '05',
    title: 'Visit Alberton Tyre Clinic & 6-Card Fan-Out',
    start: 11.8,
    end: 15.0,
    summary:
      '11.80–15.00s · Whip-slides from Sign 06 into the bold white Alberton Tyre Clinic contact & Free 6-Point Check card, then fans all 6 tyre photos smoothly back out into the 3×2 grid for a seamless loop.',
    cameraSpec: 'Full 548×672 hero dwell on Clinic Visit card (11.80–13.68s) → smooth 6-card radial fan-out (13.68–14.52s)',
    easingSpec: 'easeInOutQuint whip-in + crisp readability hold + synchronized reverse fan-out into seamless loop',
    shapeSpec: '20px rounded white contact monolith (#F5F5F5) on solid #0B0B0D with top crimson rule',
    audioSpec: 'Warm resolved chord swell on Clinic Visit card + airy reverse zoom-out whoosh',
    swatches: [
      { name: 'Almost Black', hex: '#0B0B0D' },
      { name: 'Card White', hex: '#F5F5F5' },
      { name: 'Signal Red', hex: '#FA120B' },
      { name: 'Ink Black', hex: '#0E0E10' },
    ],
  },
];

export function getActiveAtcSignsAct(t: number): ActDefinition {
  const clamped = ((t % ATC_SIGNS_DURATION) + ATC_SIGNS_DURATION) % ATC_SIGNS_DURATION;
  for (let i = ATC_SIGNS_ACTS.length - 1; i >= 0; i--) {
    if (clamped >= ATC_SIGNS_ACTS[i].start) {
      return ATC_SIGNS_ACTS[i];
    }
  }
  return ATC_SIGNS_ACTS[0];
}
