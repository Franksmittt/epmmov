import { ProjectId } from '../engine/projects';

export type SceneRole =
  | 'opener'
  | 'hook'
  | 'split'
  | 'montage'
  | 'hero'
  | 'outro';

export type VibeTag =
  | 'architectural'
  | 'rugged'
  | 'editorial'
  | 'high-energy'
  | 'direct-response'
  | 'minimal'
  | 'luxury'
  | 'industrial';

export type TransitionId =
  | 'cut'
  | 'flash'
  | 'shutter-pinch'
  | 'seven-blade'
  | 'center-slit'
  | 'barbell-wipe';

export interface TransitionSpec {
  id: TransitionId;
  name: string;
  duration: number;
  sourceProject: string;
  description: string;
}

export const TRANSITION_LIBRARY: TransitionSpec[] = [
  {
    id: 'cut',
    name: 'Razor Hard Cut',
    duration: 0,
    sourceProject: 'Universal Editorial',
    description: 'Zero-frame instantaneous editorial cut synced to downbeats.',
  },
  {
    id: 'flash',
    name: 'Polarity Strobe Flash',
    duration: 0.18,
    sourceProject: 'Projects 15, 18, 19 (WEAVE / Resistance)',
    description: 'Crisp 2-frame luminous neutral/accent strobe bridge between high-energy scenes.',
  },
  {
    id: 'shutter-pinch',
    name: 'Vertical Shutter Pinch',
    duration: 0.34,
    sourceProject: 'Project 22 (Dual-Arrow Split)',
    description: 'Collapses incoming/outgoing frame to a 0px horizontal slit before snapping open.',
  },
  {
    id: 'seven-blade',
    name: '7-Blade Architectural Wipe',
    duration: 0.38,
    sourceProject: 'Project 14 (Runva 13000LBS)',
    description: '7 symmetrical center-out vertical chalk/accent blades sweeping open the next scene.',
  },
  {
    id: 'center-slit',
    name: 'Center-Slit Split Curtain',
    duration: 0.32,
    sourceProject: 'Projects 03, 16 (Stomp / Wagtail)',
    description: 'Divides the outgoing frame cleanly down the horizontal equator, parting top & bottom.',
  },
  {
    id: 'barbell-wipe',
    name: '180° Barbell Propeller Wipe',
    duration: 0.38,
    sourceProject: 'Projects 07, 10 (Minimal / Winch-In)',
    description: 'Spinning geometric barbell sweeps 180° across the stage to invert polarity.',
  },
];

export interface WardrobeModule {
  id: string;
  name: string;
  shortName: string;
  role: SceneRole;
  sourceProjectId: ProjectId;
  sourceLabel: string;
  defaultDuration: number;
  minDuration: number;
  maxDuration: number;
  vibes: VibeTag[];
  bestFor: string[];
  description: string;
  photoSlotsNeeded: number;
  defaultHeadline: string;
  defaultSubline: string;
  defaultTag: string;
  defaultTransitionIn: TransitionId;
}

export interface MixSceneInstance {
  instanceId: string;
  moduleId: string;
  duration: number;
  headline: string;
  subline: string;
  tag: string;
  photoOffset: number;
  transitionIn: TransitionId;
  rationale?: string;
}

export interface ClientBrandKit {
  brandName: string;
  productOrService: string;
  briefText: string;
  industry: string;
  goal: string;
  vibe: VibeTag;
  offerText: string;
  ctaText: string;
  bgHex: string;
  darkHex: string;
  accentHex: string;
  lightHex: string;
  logoUrl: string | null;
  audioEnergy: 'architectural' | 'sub-bass' | 'kinetic-shutter' | 'stomp-hype';
}

export interface MixRecipe {
  id: string;
  title: string;
  directorSummary: string;
  brandKit: ClientBrandKit;
  scenes: MixSceneInstance[];
}

export const ROLE_META: Record<SceneRole, { label: string; color: string; dot: string }> = {
  opener: { label: 'Opener / Intro', color: 'text-amber-300', dot: '#F59E0B' },
  hook: { label: 'Statement Hook', color: 'text-rose-300', dot: '#F43F5E' },
  split: { label: 'Split / Before-After', color: 'text-sky-300', dot: '#38BDF8' },
  montage: { label: 'Grid / Montage', color: 'text-violet-300', dot: '#A78BFA' },
  hero: { label: 'Product / Offer', color: 'text-emerald-300', dot: '#34D399' },
  outro: { label: 'Logo Outro', color: 'text-orange-300', dot: '#FB923C' },
};

export const WARDROBE_MODULES: WardrobeModule[] = [
  // ================= OPENERS (5) =================
  {
    id: 'roller-curtain-intro',
    name: 'Paint-Roller Curtain Wipe',
    shortName: 'Roller Wipe',
    role: 'opener',
    sourceProjectId: 'krugersdorp-painters',
    sourceLabel: 'Project 20 · KDP Modular',
    defaultDuration: 2.6,
    minDuration: 1.8,
    maxDuration: 4.5,
    vibes: ['architectural', 'minimal', 'editorial'],
    bestFor: ['painting', 'roof', 'home-services', 'renovation', 'clean-reveal'],
    description:
      'Sweeps a fresh coat of warm gallery surface across dark charcoal with the client mark leading the wipe, unveiling baseline-masked uppercase typography.',
    photoSlotsNeeded: 0,
    defaultHeadline: 'ROOF PAINTING',
    defaultSubline: 'KRUGERSDORP · WEST RAND',
    defaultTag: 'SIGNATURE CRAFT',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'prompt-search-launch',
    name: '2.5D Prompt Search & Send (↑) Launch',
    shortName: 'Prompt Search',
    role: 'opener',
    sourceProjectId: 'aesthetic-therapy',
    sourceLabel: 'Projects 01, 04, 12, 14',
    defaultDuration: 3.0,
    minDuration: 2.0,
    maxDuration: 4.5,
    vibes: ['high-energy', 'direct-response', 'luxury', 'rugged'],
    bestFor: ['problem-hook', 'search-intent', '4x4', 'tech', 'service-hook'],
    description:
      'Glowing 2.5D search prompt types a high-intent customer question with a plasma cursor while a hollow delta pointer clicks Send (↑) to launch the commercial.',
    photoSlotsNeeded: 0,
    defaultHeadline: 'NEED A ROOF RESTORE?',
    defaultSubline: 'TYPE YOUR QUESTION',
    defaultTag: 'SEARCH LAUNCH',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'stomp-word-hook',
    name: '125 BPM Kinetic Stomp Hook',
    shortName: 'Stomp Hook',
    role: 'opener',
    sourceProjectId: 'dynamic-stomp-opener',
    sourceLabel: 'Projects 03, 08, 10',
    defaultDuration: 2.6,
    minDuration: 1.6,
    maxDuration: 4.0,
    vibes: ['high-energy', 'direct-response', 'rugged', 'industrial'],
    bestFor: ['price-ambush', 'promo', 'events', 'scroll-stopper'],
    description:
      'Rapid beat-synced word-by-word stomp typography slamming full-screen across alternating dark/accent polarity flashes to freeze scrollers in 0.4 seconds.',
    photoSlotsNeeded: 0,
    defaultHeadline: 'STOP PAYING DOUBLE',
    defaultSubline: 'BUILT FOR AFRICA',
    defaultTag: '125 BPM HOOK',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'four-col-grid-opener',
    name: '4-Column Modular Grid Opener',
    shortName: '4-Col Opener',
    role: 'opener',
    sourceProjectId: 'kdp-roof-nuptse',
    sourceLabel: 'Project 21 · Roof Grid',
    defaultDuration: 2.2,
    minDuration: 1.5,
    maxDuration: 3.8,
    vibes: ['architectural', 'editorial', 'rugged', 'industrial'],
    bestFor: ['before-after', 'outdoor', 'automotive', 'architecture', 'roof'],
    description:
      'Strict 4-column vertical grid over mottled charcoal grain: snaps open 1 slot, adds an adjacent contrast slot, expands 3 full-height strips, and locks all 4 edge-to-edge.',
    photoSlotsNeeded: 4,
    defaultHeadline: 'TRANSFORMED',
    defaultSubline: '4-STAGE REVEAL',
    defaultTag: 'GRID OPENER',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'asterisk-split-opener',
    name: '8-Ray Asterisk → Corner Arrows',
    shortName: 'Asterisk Split',
    role: 'opener',
    sourceProjectId: 'kdp-roof-arrows',
    sourceLabel: 'Project 22 · Dual-Arrow',
    defaultDuration: 2.5,
    minDuration: 1.8,
    maxDuration: 3.8,
    vibes: ['minimal', 'editorial', 'luxury', 'architectural'],
    bestFor: ['design', 'clean-brand', 'home-services', 'fashion', 'portfolio'],
    description:
      'Pitch-black stage with an 8-ray white asterisk splitting smoothly into opposing diagonal arrows (→ ←) that bloom open a crisp square hero window.',
    photoSlotsNeeded: 1,
    defaultHeadline: 'PRECISION FINISH',
    defaultSubline: 'CLEAN MINIMAL OPEN',
    defaultTag: 'ASTERISK MORPH',
    defaultTransitionIn: 'cut',
  },

  // ================= STATEMENT HOOKS (4) =================
  {
    id: 'swiss-statement-card',
    name: 'Swiss Charcoal Grain Statement Card',
    shortName: 'Swiss Card',
    role: 'hook',
    sourceProjectId: 'kdp-roof-nuptse',
    sourceLabel: 'Project 21 · Roof Grid',
    defaultDuration: 1.2,
    minDuration: 0.7,
    maxDuration: 2.5,
    vibes: ['editorial', 'minimal', 'rugged', 'architectural'],
    bestFor: ['pacing-beat', 'chapter-divider', 'punchline', 'authority'],
    description:
      'Stark mottled matte charcoal card stamped dead-center with giant pure-white grotesque uppercase typography (e.g., SEALED. / PROTECTED. / FOREVER.).',
    photoSlotsNeeded: 0,
    defaultHeadline: 'SEALED.',
    defaultSubline: '',
    defaultTag: 'STATEMENT',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'coming-soon-kinetic',
    name: 'Editorial Serif Kinetic Slam',
    shortName: 'Serif Slam',
    role: 'hook',
    sourceProjectId: 'boesman-lc79-resistance',
    sourceLabel: 'Project 19 · Boesman LC79',
    defaultDuration: 2.0,
    minDuration: 1.2,
    maxDuration: 3.5,
    vibes: ['luxury', 'rugged', 'high-energy', 'editorial'],
    bestFor: ['launch-teaser', 'coming-soon', 'reveal', 'automotive'],
    description:
      'High-contrast editorial italic display typography slamming in with subtle lateral speed streaks and a luminous center flare over darkened hero photography.',
    photoSlotsNeeded: 1,
    defaultHeadline: 'COMING SOON',
    defaultSubline: 'CUSTOM BUILD DROP',
    defaultTag: 'TEASER',
    defaultTransitionIn: 'flash',
  },
  {
    id: 'polarity-wipe-marquee',
    name: 'Accent Wipe & Counter-Marquee',
    shortName: 'Marquee Wipe',
    role: 'hook',
    sourceProjectId: 'wagtail-opener',
    sourceLabel: 'Projects 16, 17 · Wagtail',
    defaultDuration: 2.2,
    minDuration: 1.4,
    maxDuration: 3.6,
    vibes: ['high-energy', 'editorial', 'direct-response'],
    bestFor: ['energy-boost', 'event', 'brand-values', 'hype'],
    description:
      'Full-bleed brand-accent curtain wipe revealing three opposing oversized typographic marquee bands gliding seamlessly across the viewport.',
    photoSlotsNeeded: 0,
    defaultHeadline: 'BUILT TO LAST',
    defaultSubline: 'WEATHERPROOF · GUARANTEED',
    defaultTag: 'KINETIC MARQUEE',
    defaultTransitionIn: 'center-slit',
  },
  {
    id: 'photo-knockout-headline',
    name: 'Live Photo-Inside-Text Knockout',
    shortName: 'Photo Knockout',
    role: 'hook',
    sourceProjectId: 'wagtail-opener',
    sourceLabel: 'Projects 03, 16, 17',
    defaultDuration: 2.2,
    minDuration: 1.4,
    maxDuration: 3.5,
    vibes: ['high-energy', 'luxury', 'rugged', 'editorial'],
    bestFor: ['hero-word', 'brand-impact', 'automotive', 'craftsmanship'],
    description:
      'Massive ultra-bold display letters punched as a live offscreen mask showing slowly zooming full-color client photography inside every glyph.',
    photoSlotsNeeded: 1,
    defaultHeadline: 'TOUGH',
    defaultSubline: 'WEATHERPROOF PROTECTION',
    defaultTag: 'MASK KNOCKOUT',
    defaultTransitionIn: 'cut',
  },

  // ================= SPLIT-SCREENS & BEFORE/AFTER (4) =================
  {
    id: 'dual-arrow-before-after',
    name: 'Dual-Arrow 50/50 Before/After Split',
    shortName: 'Before / After',
    role: 'split',
    sourceProjectId: 'kdp-roof-arrows',
    sourceLabel: 'Project 22 · Dual-Arrow',
    defaultDuration: 2.4,
    minDuration: 1.5,
    maxDuration: 4.0,
    vibes: ['minimal', 'architectural', 'editorial', 'direct-response'],
    bestFor: ['before-after', 'roof', 'detailing', 'renovation', 'comparison'],
    description:
      'Opposing diagonal corner arrows bracket a sharp 50/50 horizontal split comparing Photo A (top: Before/Prep) directly against Photo B (bottom: After/Finished).',
    photoSlotsNeeded: 2,
    defaultHeadline: 'BEFORE → AFTER',
    defaultSubline: 'WEATHERED TO RESTORED',
    defaultTag: '50/50 SPLIT',
    defaultTransitionIn: 'shutter-pinch',
  },
  {
    id: 'horizontal-band-slice',
    name: 'Horizontal 50% Center-Band Punch-In',
    shortName: 'Center Band',
    role: 'split',
    sourceProjectId: 'kdp-roof-nuptse',
    sourceLabel: 'Project 21 · Roof Grid',
    defaultDuration: 2.2,
    minDuration: 1.4,
    maxDuration: 3.6,
    vibes: ['editorial', 'rugged', 'architectural', 'high-energy'],
    bestFor: ['detail-proof', 'craftsmanship', 'action-cut', 'automotive'],
    description:
      'Full-bleed wide hero shot dynamically sliced across the middle 25%–75% band by a tight contrasting macro/action shot before isolating the center strip.',
    photoSlotsNeeded: 2,
    defaultHeadline: 'PRECISION COAT',
    defaultSubline: 'DETAIL PROOF',
    defaultTag: 'BAND SLICE',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'color-pillar-hero',
    name: 'Color-Block Flanked Vertical Pillar',
    shortName: 'Color Pillar',
    role: 'split',
    sourceProjectId: 'kdp-roof-nuptse',
    sourceLabel: 'Project 21 · Roof Grid',
    defaultDuration: 2.4,
    minDuration: 1.6,
    maxDuration: 4.0,
    vibes: ['architectural', 'editorial', 'minimal', 'rugged'],
    bestFor: ['portrait-hero', 'craftsman', 'vertical-reel', 'brand-color'],
    description:
      'Centered 50% vertical hero pillar framed by alternating brand-accent and deep charcoal 25% side columns that flip left/right polarity cleanly mid-scene.',
    photoSlotsNeeded: 2,
    defaultHeadline: 'MASTER FINISH',
    defaultSubline: 'BRAND COLOR FRAME',
    defaultTag: 'COLOR PILLAR',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'hv-split-editorial-card',
    name: 'Center-Out H/V Split Editorial Card',
    shortName: 'Split Card',
    role: 'split',
    sourceProjectId: 'absolute-offroad',
    sourceLabel: 'Projects 04, 12, 14',
    defaultDuration: 2.6,
    minDuration: 1.6,
    maxDuration: 4.2,
    vibes: ['rugged', 'direct-response', 'industrial', 'luxury'],
    bestFor: ['feature-callout', 'product-card', '4x4', 'service-step'],
    description:
      'Splits open cleanly from center with subtle Ken Burns dolly pan over full-color photography and crisp architectural lower-third headline & spec line.',
    photoSlotsNeeded: 1,
    defaultHeadline: 'AIRLESS FINISH',
    defaultSubline: 'UV-STABLE ACRYLIC COATING',
    defaultTag: 'STEP 02',
    defaultTransitionIn: 'center-slit',
  },

  // ================= MULTI-FRAME GRIDS & MONTAGES (4) =================
  {
    id: 'pac-four-tile-accordion',
    name: 'PAC ■ NYC 4-Tile Asymmetric Accordion',
    shortName: '4-Tile Accordion',
    role: 'montage',
    sourceProjectId: 'krugersdorp-painters',
    sourceLabel: 'Project 20 · KDP Modular',
    defaultDuration: 3.8,
    minDuration: 2.4,
    maxDuration: 5.5,
    vibes: ['architectural', 'minimal', 'editorial', 'luxury'],
    bestFor: ['process-steps', 'portfolio', 'multi-shot', 'gallery'],
    description:
      'Flanking wide architectural words push cleanly apart as 4 exact PAC-proportioned windows (90:174:55:138) stagger open left-to-right and cascade shut.',
    photoSlotsNeeded: 4,
    defaultHeadline: 'KDP',
    defaultSubline: 'ROOF',
    defaultTag: '4-TILE PROCESS',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'three-panel-triptych',
    name: '3-Panel Cinema Filmstrip Triptych',
    shortName: '3× Triptych',
    role: 'montage',
    sourceProjectId: 'boesman-lc79-resistance',
    sourceLabel: 'Projects 18, 19 · Resistance',
    defaultDuration: 2.4,
    minDuration: 1.5,
    maxDuration: 4.0,
    vibes: ['high-energy', 'rugged', 'editorial', 'industrial'],
    bestFor: ['multi-angle', 'events', 'automotive', 'fast-montage'],
    description:
      '3 stacked horizontal cinema frames separated by razor matte bars, running staggered counter-pans across three distinct shots simultaneously.',
    photoSlotsNeeded: 3,
    defaultHeadline: 'ALL ANGLES',
    defaultSubline: 'TRIPLE FRAME',
    defaultTag: 'TRIPTYCH',
    defaultTransitionIn: 'flash',
  },
  {
    id: 'elastic-bento-proof',
    name: 'Elastic 3-Tile Proof Bento Wall',
    shortName: 'Elastic Bento',
    role: 'montage',
    sourceProjectId: 'skyscanner-motion',
    sourceLabel: 'Projects 05, 11 · Skyscanner',
    defaultDuration: 3.2,
    minDuration: 2.0,
    maxDuration: 4.8,
    vibes: ['architectural', 'direct-response', 'minimal', 'editorial'],
    bestFor: ['3-benefits', 'warranty', 'trust-pillars', 'service-list'],
    description:
      'Emphasised cubic-bezier(0.38, 0, 0.04, 1) bento wall that dynamically shifts layout weight across 3 proof tiles so each guarantee gets spotlight focus.',
    photoSlotsNeeded: 3,
    defaultHeadline: 'PREP · SEAL · COAT',
    defaultSubline: 'HYDRO-WASH | WATERPROOF | 10-YR FINISH',
    defaultTag: '3-PILLAR PROOF',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'concentric-mood-tunnel',
    name: '6-Layer Concentric Optical Tunnel',
    shortName: '6× Tunnel',
    role: 'montage',
    sourceProjectId: 'wagtail-opener',
    sourceLabel: 'Projects 16, 17 · Wagtail',
    defaultDuration: 2.6,
    minDuration: 1.6,
    maxDuration: 4.0,
    vibes: ['high-energy', 'luxury', 'editorial', 'rugged'],
    bestFor: ['climax-build', 'showreel', 'automotive', 'lifestyle'],
    description:
      'Six concentric nested picture-in-picture photo frames zooming smoothly outward around a bold centered single-word anchor.',
    photoSlotsNeeded: 4,
    defaultHeadline: 'BUILT.',
    defaultSubline: 'OPTICAL DEPTH',
    defaultTag: '6× TUNNEL',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'modular-editorial-carousel',
    name: 'Stepped Editorial Product Carousel',
    shortName: 'Stepped Carousel',
    role: 'montage',
    sourceProjectId: 'cambridge-audio-carousel',
    sourceLabel: 'Project 25 · Cambridge Audio',
    defaultDuration: 4.5,
    minDuration: 3.0,
    maxDuration: 9.0,
    vibes: ['luxury', 'editorial', 'minimal', 'architectural'],
    bestFor: ['product-drop', 'audio', 'luxury', 'lookbook', 'catalog', 'ecommerce', 'lineup'],
    description:
      'Gallery-grade 4:5 modular cards gliding across pitch black in crisp 1.50s stepped detents (0.48s dead-still dwell + 0.97s exponential whip-settle) mixing serif manifestos, client photography, and "Shop now" catalog cards.',
    photoSlotsNeeded: 3,
    defaultHeadline: 'CRAFTED FOR DETAIL',
    defaultSubline: 'SIGNATURE COLLECTION',
    defaultTag: 'SHOP NOW',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'vertical-accordion-index',
    name: 'Vertical Depth-Accordion Index',
    shortName: 'Depth Accordion',
    role: 'montage',
    sourceProjectId: 'vertical-accordion-index',
    sourceLabel: 'Project 26 · Editorial Index',
    defaultDuration: 5.4,
    minDuration: 3.6,
    maxDuration: 9.0,
    vibes: ['editorial', 'minimal', 'luxury', 'architectural'],
    bestFor: ['portfolio', 'case-studies', 'agency', 'showreel', 'reels', 'vertical-brand', 'catalog'],
    description:
      'Power-of-2 vertical accordion stack (400→200→100px) with constant hairline micro-caption gaps and giant behind-card center titles revealed cleanly across the parting gap on every 1.80s whip-settle surge.',
    photoSlotsNeeded: 4,
    defaultHeadline: 'SELECTED WORKS',
    defaultSubline: 'DESIGN · MOTION · CRAFT',
    defaultTag: 'INDEX 01–05',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'spatial-exhibition-reel',
    name: 'Z-Depth Spatial Collage & Exhibition Whip',
    shortName: 'Spatial Reel',
    role: 'montage',
    sourceProjectId: 'generalcondition-exhibition',
    sourceLabel: 'Project 27 · General Condition',
    defaultDuration: 5.0,
    minDuration: 3.2,
    maxDuration: 10.0,
    vibes: ['editorial', 'luxury', 'architectural', 'minimal'],
    bestFor: ['branding', 'portfolio', 'agency', 'packaging', 'lookbook', 'identity', 'merch'],
    description:
      'Opens on a 3-plane Z-depth scattered portfolio cloud descending in parallax, converges smoothly into a 73%-tall horizontal exhibition carousel whipping across client plates, and blooms outward into a reverse Z-depth hero lockup.',
    photoSlotsNeeded: 4,
    defaultHeadline: 'BRAND IDENTITY',
    defaultSubline: 'PACKAGING · DIGITAL · PRINT',
    defaultTag: 'EXHIBITION 01–07',
    defaultTransitionIn: 'cut',
  },

  // ================= PRODUCT HERO & OFFER MODULES (3) =================
  {
    id: 'macro-slam-product',
    name: '3.6× Macro Blur-Slam Product Hero',
    shortName: '3.6× Hero Slam',
    role: 'hero',
    sourceProjectId: 'havoline-promo',
    sourceLabel: 'Projects 08, 11 · Havoline/Runva',
    defaultDuration: 2.4,
    minDuration: 1.6,
    maxDuration: 3.8,
    vibes: ['direct-response', 'high-energy', 'rugged', 'industrial'],
    bestFor: ['product-launch', 'macro-texture', 'retail', 'impact-reveal'],
    description:
      'Oversized 3.6× macro frame slams down rapidly to crisp 1.0× focal lock with a subtle radial glow burst and clean high-contrast title callout.',
    photoSlotsNeeded: 1,
    defaultHeadline: 'WEATHERPROOF COAT',
    defaultSubline: 'UV & HAIL RESISTANT FINISH',
    defaultTag: 'HERO PROOF',
    defaultTransitionIn: 'flash',
  },
  {
    id: 'barbell-price-drop',
    name: '180° Barbell Wipe & Rolling Offer',
    shortName: 'Offer / Price Drop',
    role: 'hero',
    sourceProjectId: 'winchin-bullbar',
    sourceLabel: 'Projects 07, 10 · Winch-In',
    defaultDuration: 2.8,
    minDuration: 1.8,
    maxDuration: 4.5,
    vibes: ['direct-response', 'industrial', 'high-energy', 'minimal'],
    bestFor: ['special-offer', 'price-drop', 'discount', 'retail', 'quote'],
    description:
      'High-impact direct-response offer module: strikes through anchor copy or opens with a spinning barbell wipe into a bold oversized offer/price headline.',
    photoSlotsNeeded: 0,
    defaultHeadline: 'FREE ON-SITE QUOTE',
    defaultSubline: 'WINTER ROOF SPECIAL · SAVE 20%',
    defaultTag: 'LIMITED OFFER',
    defaultTransitionIn: 'barbell-wipe',
  },
  {
    id: 'four-spoke-turntable',
    name: 'Clockwise 4-Spoke Showcase Wheel',
    shortName: '4-Spoke Wheel',
    role: 'hero',
    sourceProjectId: 'winchin-turntable',
    sourceLabel: 'Project 13 · Oxygo Turntable',
    defaultDuration: 3.2,
    minDuration: 2.2,
    maxDuration: 5.0,
    vibes: ['minimal', 'luxury', 'architectural', 'editorial'],
    bestFor: ['color-swatches', 'product-lineup', 'variants', 'roof-colors'],
    description:
      'Concentric studio disc with a left-pivoted Easy-Ease clockwise arc rotating through 4 distinct product/color showcase cards with crisp swatch indicators.',
    photoSlotsNeeded: 4,
    defaultHeadline: 'CHOOSE YOUR FINISH',
    defaultSubline: 'CHARCOAL · TERRACOTTA · SLATE · GRAPHITE',
    defaultTag: '4-VARIANT WHEEL',
    defaultTransitionIn: 'cut',
  },

  // ================= LOGO OUTROS (4) =================
  {
    id: 'charcoal-curtain-outro',
    name: 'Charcoal Curtain & Official Logo Outro',
    shortName: 'Charcoal Outro',
    role: 'outro',
    sourceProjectId: 'krugersdorp-painters',
    sourceLabel: 'Project 20 · KDP Modular',
    defaultDuration: 3.0,
    minDuration: 2.0,
    maxDuration: 4.5,
    vibes: ['architectural', 'luxury', 'minimal', 'editorial'],
    bestFor: ['premium-finish', 'services', 'corporate', 'trust'],
    description:
      'Center-out deep matte charcoal panel expands smoothly to unveil the client logo PNG, center-out accent rule, uppercase brand wordmark, and clean unboxed CTA.',
    photoSlotsNeeded: 0,
    defaultHeadline: 'KRUGERSDORP PAINTING',
    defaultSubline: 'ROOF PAINTING · WATERPROOFING',
    defaultTag: 'FREE ON-SITE QUOTES',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'dual-column-endcard',
    name: 'Dual-Column Manifesto + Logo End Card',
    shortName: 'Dual-Col Outro',
    role: 'outro',
    sourceProjectId: 'kdp-roof-nuptse',
    sourceLabel: 'Project 21 · Roof Grid',
    defaultDuration: 3.0,
    minDuration: 2.0,
    maxDuration: 4.5,
    vibes: ['editorial', 'rugged', 'architectural', 'minimal'],
    bestFor: ['reels', 'vertical-brand', 'outdoor', 'statement-close'],
    description:
      'Balanced 2-column dark mottled charcoal end card pairing a stacked 3-line manifesto on the left against an accent divider and official client logo on the right.',
    photoSlotsNeeded: 0,
    defaultHeadline: 'ROOF PAINTING BUILT TO LAST',
    defaultSubline: 'KRUGERSDORP PAINTING',
    defaultTag: 'WEST RAND',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'arrow-bracket-outro',
    name: 'Opposing Arrow-Bracket Logo Lockup',
    shortName: 'Arrow Outro',
    role: 'outro',
    sourceProjectId: 'kdp-roof-arrows',
    sourceLabel: 'Project 22 · Dual-Arrow',
    defaultDuration: 3.0,
    minDuration: 2.0,
    maxDuration: 4.5,
    vibes: ['minimal', 'editorial', 'luxury', 'architectural'],
    bestFor: ['clean-loop', 'design', 'architecture', 'modern-brand'],
    description:
      '8-ray white asterisk parts horizontally into opposing white arrows (→ ←) bracketing the official client logo, accent hairline, and crisp CTA before looping shut.',
    photoSlotsNeeded: 0,
    defaultHeadline: 'KRUGERSDORP PAINTING',
    defaultSubline: 'ROOF PAINTING · WATERPROOFING',
    defaultTag: 'BOOK YOUR FREE QUOTE',
    defaultTransitionIn: 'shutter-pinch',
  },
  {
    id: 'checkerboard-to-logo-outro',
    name: '4×4 Checkerboard Cascade → Logo',
    shortName: 'Grid → Logo',
    role: 'outro',
    sourceProjectId: 'kdp-roof-nuptse',
    sourceLabel: 'Projects 15, 21 · Nuptse/WEAVE',
    defaultDuration: 3.2,
    minDuration: 2.2,
    maxDuration: 4.5,
    vibes: ['high-energy', 'rugged', 'industrial', 'direct-response'],
    bestFor: ['punchy-close', 'automotive', 'promo', 'hype-outro'],
    description:
      '16-cell photo & brand-color mosaic extinguishes in 5 rhythmic stepped waves into a sharp polarity flash unveiling the official client logo and CTA.',
    photoSlotsNeeded: 4,
    defaultHeadline: 'KRUGERSDORP PAINTING',
    defaultSubline: 'GET YOUR FREE QUOTE TODAY',
    defaultTag: 'CALL / WHATSAPP',
    defaultTransitionIn: 'seven-blade',
  },
];

export function getWardrobeModuleById(id: string): WardrobeModule {
  return WARDROBE_MODULES.find((m) => m.id === id) ?? WARDROBE_MODULES[0];
}

export function getTotalRecipeDuration(scenes: MixSceneInstance[]): number {
  return Math.max(1, scenes.reduce((sum, s) => sum + Math.max(0.6, s.duration), 0));
}
