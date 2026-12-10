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

export type RenderTechBadge =
  | 'Canvas 2D'
  | 'Three.js 3D WebGL'
  | '2D Physics'
  | 'Vector Font'
  | '10fps Cel';

export type ModuleCategory =
  | '3d-webgl'
  | 'kinetic-type'
  | 'product-auto'
  | 'character-news'
  | 'editorial-photo';

export type TransitionId =
  | 'cut'
  | 'flash'
  | 'shutter-pinch'
  | 'seven-blade'
  | 'center-slit'
  | 'barbell-wipe'
  | 'horizontal-zip'
  | 'ink-blob-cut'
  | 'shutter-blur-wipe'
  | 'chromatic-slit';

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
  {
    id: 'horizontal-zip',
    name: '8-Strip Horizontal Zip',
    duration: 0.30,
    sourceProject: 'Project 49 (Fit One Five Kinetic)',
    description: 'Slices the stage into 8 alternating horizontal scan-strips that zip ±X in opposing directions into the next scene.',
  },
  {
    id: 'ink-blob-cut',
    name: 'Ink-Blob Polarity Bleed',
    duration: 0.36,
    sourceProject: 'Project 49 (Fit One Five Kinetic)',
    description: 'High-contrast organic ink-blot mask blooms out from center and flips polarity into the incoming frame.',
  },
  {
    id: 'shutter-blur-wipe',
    name: '180° Shutter-Blur Sweep',
    duration: 0.32,
    sourceProject: 'Project 47 (Royal Black Mile)',
    description: 'Directional high-velocity horizontal whip-pan layered with multi-pass directional motion ghosting.',
  },
  {
    id: 'chromatic-slit',
    name: 'Volumetric Chromatic Slit',
    duration: 0.38,
    sourceProject: 'Project 29 (Power of Light)',
    description: 'Center vertical luminous slit blooms with RGB spectral fringe before parting cleanly into the next scene.',
  },
];

export interface WardrobeModule {
  id: string;
  name: string;
  shortName: string;
  role: SceneRole;
  category: ModuleCategory;
  renderTech: RenderTechBadge;
  sourceProjectId: ProjectId;
  sourceLabel: string;
  defaultDuration: number;
  minDuration: number;
  maxDuration: number;
  vibes: VibeTag[];
  bestFor: string[];
  description: string;
  howItWorks: string;
  customizableControls: string[];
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

export const CATEGORY_META: Record<
  ModuleCategory,
  { label: string; shortLabel: string; color: string; description: string }
> = {
  '3d-webgl': {
    label: '3D WebGL (Three.js)',
    shortLabel: '3D WebGL',
    color: 'text-cyan-300',
    description: 'Hardware-accelerated Three.js PBR cards, 3D wheels, 52k particle clouds, 3D prisms & kinetic ribbons.',
  },
  'kinetic-type': {
    label: 'Kinetic Type & Optical',
    shortLabel: 'Kinetic Type',
    color: 'text-amber-300',
    description: 'High-impact typography slams, strobe grids, vector fonts, light optics, physics waves & logo monograms.',
  },
  'product-auto': {
    label: 'Product & Automotive',
    shortLabel: 'Product / Auto',
    color: 'text-emerald-300',
    description: 'Tyres, alloy wheels, 4x4 builds, off-road lighting, shock absorbers, winches & diagnostic spec callouts.',
  },
  'character-news': {
    label: 'Stickman & Explainer',
    shortLabel: 'Character / News',
    color: 'text-pink-300',
    description: 'Strict 10fps hand-drawn cel stickman animations and editorial news-briefing data cards.',
  },
  'editorial-photo': {
    label: 'Editorial & Photo Grids',
    shortLabel: 'Editorial / Photo',
    color: 'text-indigo-300',
    description: 'Swiss galleries, before/after splits, stepped carousels, Z-depth collages & architectural curtains.',
  },
};

export const WARDROBE_MODULES: WardrobeModule[] = [
  // =========================================================================
  // CORE MODULAR SCENES (27 ORIGINAL — PRESERVED FOR SAVED RECIPES)
  // =========================================================================

  // ================= OPENERS (5) =================
  {
    id: 'roller-curtain-intro',
    name: 'Paint-Roller Curtain Wipe',
    shortName: 'Roller Wipe',
    role: 'opener',
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'krugersdorp-painters',
    sourceLabel: 'Project 20 · KDP Modular',
    defaultDuration: 2.6,
    minDuration: 1.8,
    maxDuration: 4.5,
    vibes: ['architectural', 'minimal', 'editorial'],
    bestFor: ['painting', 'roof', 'home-services', 'renovation', 'clean-reveal'],
    description:
      'Sweeps a fresh coat of warm gallery surface across dark charcoal with the client mark leading the wipe, unveiling baseline-masked uppercase typography.',
    howItWorks:
      'Canvas 2D Bezier curtain sweep pushes a full-height Brand Surface panel across dark charcoal while unveiling clipped baseline-masked headline & subline typography.',
    customizableControls: ['Headline', 'Subline', 'Tag', 'Brand Surface/Dark/Accent colors', 'Logo PNG'],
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
    category: 'kinetic-type',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'aesthetic-therapy',
    sourceLabel: 'Projects 01, 04, 12, 14',
    defaultDuration: 3.0,
    minDuration: 2.0,
    maxDuration: 4.5,
    vibes: ['high-energy', 'direct-response', 'luxury', 'rugged'],
    bestFor: ['problem-hook', 'search-intent', '4x4', 'tech', 'service-hook'],
    description:
      'Glowing 2.5D search prompt types a high-intent customer question with a plasma cursor while a hollow delta pointer clicks Send (↑) to launch the commercial.',
    howItWorks:
      'Procedural keystroke accumulator types the Headline inside a glassmorphic prompt pill framed by an accent plasma aura, followed by a Bezier-curved pointer clicking Send (↑).',
    customizableControls: ['Headline (Search Prompt)', 'Subline', 'Accent Glow color'],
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
    category: 'kinetic-type',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'dynamic-stomp-opener',
    sourceLabel: 'Projects 03, 08, 10',
    defaultDuration: 2.6,
    minDuration: 1.6,
    maxDuration: 4.0,
    vibes: ['high-energy', 'direct-response', 'rugged', 'industrial'],
    bestFor: ['price-ambush', 'promo', 'events', 'scroll-stopper'],
    description:
      'Rapid beat-synced word-by-word stomp typography slamming full-screen across alternating dark/accent polarity flashes to freeze scrollers in 0.4 seconds.',
    howItWorks:
      'Splits Headline + Subline into percussive word beats that alternate across Dark, Accent, and Light polarity cards with expo scale-slam impact.',
    customizableControls: ['Headline (Stomp Words)', 'Subline', 'Dark/Accent/Light polarity colors'],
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
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'kdp-roof-nuptse',
    sourceLabel: 'Project 21 · Roof Grid',
    defaultDuration: 2.2,
    minDuration: 1.5,
    maxDuration: 3.8,
    vibes: ['architectural', 'editorial', 'rugged', 'industrial'],
    bestFor: ['before-after', 'outdoor', 'automotive', 'architecture', 'roof'],
    description:
      'Strict 4-column vertical grid over mottled charcoal grain: snaps open 1 slot, adds an adjacent contrast slot, expands 3 full-height strips, and locks all 4 edge-to-edge.',
    howItWorks:
      'Divides the frame into 4 razor-gapped vertical columns over mottled film grain, stepping 1 → 2 → 3 → 4 live photo strips with per-column subtle zoom.',
    customizableControls: ['Headline', '4 Client Photos (Photo Offset)', 'Dark/Accent theme'],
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
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'kdp-roof-arrows',
    sourceLabel: 'Project 22 · Dual-Arrow',
    defaultDuration: 2.5,
    minDuration: 1.8,
    maxDuration: 3.8,
    vibes: ['minimal', 'editorial', 'luxury', 'architectural'],
    bestFor: ['design', 'clean-brand', 'home-services', 'fashion', 'portfolio'],
    description:
      'Pitch-black stage with an 8-ray white asterisk splitting smoothly into opposing diagonal arrows (→ ←) that bloom open a crisp square hero window.',
    howItWorks:
      'Vector 8-ray geometric asterisk rotates and parts into opposing corner bracket arrows while scaling open a sharp centered photo window.',
    customizableControls: ['Headline', 'Subline', '1 Hero Photo', 'Light/Accent colors'],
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
    category: 'kinetic-type',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'kdp-roof-nuptse',
    sourceLabel: 'Project 21 · Roof Grid',
    defaultDuration: 1.2,
    minDuration: 0.7,
    maxDuration: 2.5,
    vibes: ['editorial', 'minimal', 'rugged', 'architectural'],
    bestFor: ['pacing-beat', 'chapter-divider', 'punchline', 'authority'],
    description:
      'Stark mottled matte charcoal card stamped dead-center with giant pure-white grotesque uppercase typography (e.g., SEALED. / PROTECTED. / FOREVER.).',
    howItWorks:
      'Renders procedural mottled charcoal grain with dead-center Swiss grotesque typography and subtle micro-punch scale for fast pacing dividers.',
    customizableControls: ['Headline (Single Impact Word)', 'Subline', 'Dark/Light colors'],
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
    category: 'kinetic-type',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'boesman-lc79-resistance',
    sourceLabel: 'Project 19 · Boesman LC79',
    defaultDuration: 2.0,
    minDuration: 1.2,
    maxDuration: 3.5,
    vibes: ['luxury', 'rugged', 'high-energy', 'editorial'],
    bestFor: ['launch-teaser', 'coming-soon', 'reveal', 'automotive'],
    description:
      'High-contrast editorial italic display typography slamming in with subtle lateral speed streaks and a luminous center flare over darkened hero photography.',
    howItWorks:
      'Darkens client hero photo beneath directional kinetic streak lines and an exponential-in italic serif slam paired with an accent flare.',
    customizableControls: ['Headline', 'Subline', '1 Hero Photo', 'Accent Flare color'],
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
    category: 'kinetic-type',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'wagtail-opener',
    sourceLabel: 'Projects 16, 17 · Wagtail',
    defaultDuration: 2.2,
    minDuration: 1.4,
    maxDuration: 3.6,
    vibes: ['high-energy', 'editorial', 'direct-response'],
    bestFor: ['energy-boost', 'event', 'brand-values', 'hype'],
    description:
      'Full-bleed brand-accent curtain wipe revealing three opposing oversized typographic marquee bands gliding seamlessly across the viewport.',
    howItWorks:
      'Sweeps an accent curtain diagonally/vertically to unveil 3 full-width opposing horizontal marquee rows with solid vs. outlined type contrast.',
    customizableControls: ['Headline (Marquee Word)', 'Subline', 'Accent/Light colors'],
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
    category: 'kinetic-type',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'wagtail-opener',
    sourceLabel: 'Projects 03, 16, 17',
    defaultDuration: 2.2,
    minDuration: 1.4,
    maxDuration: 3.5,
    vibes: ['high-energy', 'luxury', 'rugged', 'editorial'],
    bestFor: ['hero-word', 'brand-impact', 'automotive', 'craftsmanship'],
    description:
      'Massive ultra-bold display letters punched as a live offscreen mask showing slowly zooming full-color client photography inside every glyph.',
    howItWorks:
      'Uses an offscreen Canvas `source-in` composite mask so zooming client photography plays live inside giant bold headline letterforms.',
    customizableControls: ['Headline (Knockout Word)', 'Subline', '1 Hero Photo'],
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
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'kdp-roof-arrows',
    sourceLabel: 'Project 22 · Dual-Arrow',
    defaultDuration: 2.4,
    minDuration: 1.5,
    maxDuration: 4.0,
    vibes: ['minimal', 'architectural', 'editorial', 'direct-response'],
    bestFor: ['before-after', 'roof', 'detailing', 'renovation', 'comparison'],
    description:
      'Opposing diagonal corner arrows bracket a sharp 50/50 horizontal split comparing Photo A (top: Before/Prep) directly against Photo B (bottom: After/Finished).',
    howItWorks:
      'Splits the canvas horizontally 50/50 with opposing vector corner arrows and crisp label callouts contrasting Before vs. After photos.',
    customizableControls: ['Headline', 'Subline', '2 Client Photos (Before & After)'],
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
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'kdp-roof-nuptse',
    sourceLabel: 'Project 21 · Roof Grid',
    defaultDuration: 2.2,
    minDuration: 1.4,
    maxDuration: 3.6,
    vibes: ['editorial', 'rugged', 'architectural', 'high-energy'],
    bestFor: ['detail-proof', 'craftsmanship', 'action-cut', 'automotive'],
    description:
      'Full-bleed wide hero shot dynamically sliced across the middle 25%–75% band by a tight contrasting macro/action shot before isolating the center strip.',
    howItWorks:
      'Clips a 50%-tall center ribbon over a full-bleed wide photo to punch in a macro detail shot mid-scene, then drops surrounding framing to charcoal.',
    customizableControls: ['Headline', 'Subline', '2 Client Photos (Wide + Macro)'],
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
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'kdp-roof-nuptse',
    sourceLabel: 'Project 21 · Roof Grid',
    defaultDuration: 2.4,
    minDuration: 1.6,
    maxDuration: 4.0,
    vibes: ['architectural', 'editorial', 'minimal', 'rugged'],
    bestFor: ['portrait-hero', 'craftsman', 'vertical-reel', 'brand-color'],
    description:
      'Centered 50% vertical hero pillar framed by alternating brand-accent and deep charcoal 25% side columns that flip left/right polarity cleanly mid-scene.',
    howItWorks:
      'Renders a 25% / 50% / 25% architectural tri-column layout where the side color pillars swap brand accent and charcoal polarity at midpoint.',
    customizableControls: ['Headline', 'Subline', '2 Client Photos', 'Accent/Dark colors'],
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
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'absolute-offroad',
    sourceLabel: 'Projects 04, 12, 14',
    defaultDuration: 2.6,
    minDuration: 1.6,
    maxDuration: 4.2,
    vibes: ['rugged', 'direct-response', 'industrial', 'luxury'],
    bestFor: ['feature-callout', 'product-card', '4x4', 'service-step'],
    description:
      'Splits open cleanly from center with subtle Ken Burns dolly pan over full-color photography and crisp architectural lower-third headline & spec line.',
    howItWorks:
      'Expands a center-out rectangular clip with smooth Ken Burns camera push and an architectural accent rule framing the lower-third copy.',
    customizableControls: ['Headline', 'Subline', 'Tag (Step)', '1 Client Photo'],
    photoSlotsNeeded: 1,
    defaultHeadline: 'AIRLESS FINISH',
    defaultSubline: 'UV-STABLE ACRYLIC COATING',
    defaultTag: 'STEP 02',
    defaultTransitionIn: 'center-slit',
  },

  // ================= MULTI-FRAME GRIDS & MONTAGES (7) =================
  {
    id: 'pac-four-tile-accordion',
    name: 'PAC ■ NYC 4-Tile Asymmetric Accordion',
    shortName: '4-Tile Accordion',
    role: 'montage',
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'krugersdorp-painters',
    sourceLabel: 'Project 20 · KDP Modular',
    defaultDuration: 3.8,
    minDuration: 2.4,
    maxDuration: 5.5,
    vibes: ['architectural', 'minimal', 'editorial', 'luxury'],
    bestFor: ['process-steps', 'portfolio', 'multi-shot', 'gallery'],
    description:
      'Flanking wide architectural words push cleanly apart as 4 exact PAC-proportioned windows (90:174:55:138) stagger open left-to-right and cascade shut.',
    howItWorks:
      'Dynamically expands 4 asymmetric photo windows between flanking brand words using exact 90:174:55:138 golden ratios over warm gallery paper.',
    customizableControls: ['Headline (Left Word)', 'Subline (Right Word)', '4 Client Photos', 'Surface Color'],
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
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'boesman-lc79-resistance',
    sourceLabel: 'Projects 18, 19 · Resistance',
    defaultDuration: 2.4,
    minDuration: 1.5,
    maxDuration: 4.0,
    vibes: ['high-energy', 'rugged', 'editorial', 'industrial'],
    bestFor: ['multi-angle', 'events', 'automotive', 'fast-montage'],
    description:
      '3 stacked horizontal cinema frames separated by razor matte bars, running staggered counter-pans across three distinct shots simultaneously.',
    howItWorks:
      'Stacks 3 horizontal widescreen bands separated by thin black film bars, sliding each band in opposing X-directions for multi-angle velocity.',
    customizableControls: ['Headline', 'Subline', '3 Client Photos'],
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
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'skyscanner-motion',
    sourceLabel: 'Projects 05, 11 · Skyscanner',
    defaultDuration: 3.2,
    minDuration: 2.0,
    maxDuration: 4.8,
    vibes: ['architectural', 'direct-response', 'minimal', 'editorial'],
    bestFor: ['3-benefits', 'warranty', 'trust-pillars', 'service-list'],
    description:
      'Emphasised cubic-bezier(0.38, 0, 0.04, 1) bento wall that dynamically shifts layout weight across 3 proof tiles so each guarantee gets spotlight focus.',
    howItWorks:
      'Animates grid-track weights with emphasised easing so 3 proof cards take turns expanding into the hero spotlight slot.',
    customizableControls: ['Headline', 'Subline (Pipe-separated 3 Pillars)', '3 Client Photos'],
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
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'wagtail-opener',
    sourceLabel: 'Projects 16, 17 · Wagtail',
    defaultDuration: 2.6,
    minDuration: 1.6,
    maxDuration: 4.0,
    vibes: ['high-energy', 'luxury', 'editorial', 'rugged'],
    bestFor: ['climax-build', 'showreel', 'automotive', 'lifestyle'],
    description:
      'Six concentric nested picture-in-picture photo frames zooming smoothly outward around a bold centered single-word anchor.',
    howItWorks:
      'Draws 6 nested exponentially scaled photo frames zooming outward in continuous depth cadence beneath a centered bold anchor word.',
    customizableControls: ['Headline (Center Word)', '4 Client Photos'],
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
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'cambridge-audio-carousel',
    sourceLabel: 'Project 25 · Cambridge Audio',
    defaultDuration: 4.5,
    minDuration: 3.0,
    maxDuration: 9.0,
    vibes: ['luxury', 'editorial', 'minimal', 'architectural'],
    bestFor: ['product-drop', 'audio', 'luxury', 'lookbook', 'catalog', 'ecommerce', 'lineup'],
    description:
      'Gallery-grade 4:5 modular cards gliding across pitch black in crisp 1.50s stepped detents (0.48s dead-still dwell + 0.97s exponential whip-settle) mixing serif manifestos, client photography, and "Shop now" catalog cards.',
    howItWorks:
      'Advances a 4:5 gallery track across pitch black using stepped dwell-and-whip detents alternating manifesto typography cards with product photography.',
    customizableControls: ['Headline (Manifesto)', 'Subline', 'Tag (CTA)', '3 Client Photos'],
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
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'vertical-accordion-index',
    sourceLabel: 'Project 26 · Editorial Index',
    defaultDuration: 5.4,
    minDuration: 3.6,
    maxDuration: 9.0,
    vibes: ['editorial', 'minimal', 'luxury', 'architectural'],
    bestFor: ['portfolio', 'case-studies', 'agency', 'showreel', 'reels', 'vertical-brand', 'catalog'],
    description:
      'Power-of-2 vertical accordion stack (400→200→100px) with constant hairline micro-caption gaps and giant behind-card center titles revealed cleanly across the parting gap on every 1.80s whip-settle surge.',
    howItWorks:
      'Maintains a geometric power-of-2 vertical card stack that parts open every 1.8s to expose giant typography layered behind the sliding plates.',
    customizableControls: ['Headline', 'Subline', 'Tag', '4 Client Photos'],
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
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'generalcondition-exhibition',
    sourceLabel: 'Project 27 · General Condition',
    defaultDuration: 5.0,
    minDuration: 3.2,
    maxDuration: 10.0,
    vibes: ['editorial', 'luxury', 'architectural', 'minimal'],
    bestFor: ['branding', 'portfolio', 'agency', 'packaging', 'lookbook', 'identity', 'merch'],
    description:
      'Opens on a 3-plane Z-depth scattered portfolio cloud descending in parallax, converges smoothly into a 73%-tall horizontal exhibition carousel whipping across client plates, and blooms outward into a reverse Z-depth hero lockup.',
    howItWorks:
      'Transitions across 3 spatial stages: multi-depth parallax scatter → high-speed horizontal exhibition strip → reverse fan-out hero lockup.',
    customizableControls: ['Headline', 'Subline', 'Tag', '4 Client Photos'],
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
    category: 'product-auto',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'havoline-promo',
    sourceLabel: 'Projects 08, 11 · Havoline/Runva',
    defaultDuration: 2.4,
    minDuration: 1.6,
    maxDuration: 3.8,
    vibes: ['direct-response', 'high-energy', 'rugged', 'industrial'],
    bestFor: ['product-launch', 'macro-texture', 'retail', 'impact-reveal'],
    description:
      'Oversized 3.6× macro frame slams down rapidly to crisp 1.0× focal lock with a subtle radial glow burst and clean high-contrast title callout.',
    howItWorks:
      'Slams hero photography down from 3.6× scale to 1.0× focal lock on an exponential curve with an accent radial shock glow and clean lower title.',
    customizableControls: ['Headline', 'Subline', 'Tag', '1 Hero Photo', 'Accent Glow'],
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
    category: 'product-auto',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'winchin-bullbar',
    sourceLabel: 'Projects 07, 10 · Winch-In',
    defaultDuration: 2.8,
    minDuration: 1.8,
    maxDuration: 4.5,
    vibes: ['direct-response', 'industrial', 'high-energy', 'minimal'],
    bestFor: ['special-offer', 'price-drop', 'discount', 'retail', 'quote'],
    description:
      'High-impact direct-response offer module: strikes through anchor copy or opens with a spinning barbell wipe into a bold oversized offer/price headline.',
    howItWorks:
      'Sweeps a 180° geometric barbell across contrasting polarity cards to unveil a giant centered offer/price lockup with accent underline.',
    customizableControls: ['Headline (Offer/Price)', 'Subline', 'Tag', 'Accent/Dark colors'],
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
    category: 'product-auto',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'winchin-turntable',
    sourceLabel: 'Project 13 · Oxygo Turntable',
    defaultDuration: 3.2,
    minDuration: 2.2,
    maxDuration: 5.0,
    vibes: ['minimal', 'luxury', 'architectural', 'editorial'],
    bestFor: ['color-swatches', 'product-lineup', 'variants', 'roof-colors'],
    description:
      'Concentric studio disc with a left-pivoted Easy-Ease clockwise arc rotating through 4 distinct product/color showcase cards with crisp swatch indicators.',
    howItWorks:
      'Rotates 4 product cards on a left-pivoted concentric orbital disc using smooth Easy-Ease 90° detents and live variant indicator dots.',
    customizableControls: ['Headline', 'Subline (4 Variants)', '4 Client Photos', 'Surface/Accent colors'],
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
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'krugersdorp-painters',
    sourceLabel: 'Project 20 · KDP Modular',
    defaultDuration: 3.0,
    minDuration: 2.0,
    maxDuration: 4.5,
    vibes: ['architectural', 'luxury', 'minimal', 'editorial'],
    bestFor: ['premium-finish', 'services', 'corporate', 'trust'],
    description:
      'Center-out deep matte charcoal panel expands smoothly to unveil the client logo PNG, center-out accent rule, uppercase brand wordmark, and clean unboxed CTA.',
    howItWorks:
      'Expands a deep charcoal center curtain unveiling your uploaded Logo PNG, animated center-out accent hairline, brand wordmark, and crisp CTA.',
    customizableControls: ['Headline (Brand)', 'Subline', 'Tag (CTA)', 'Logo PNG', 'Dark/Accent colors'],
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
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'kdp-roof-nuptse',
    sourceLabel: 'Project 21 · Roof Grid',
    defaultDuration: 3.0,
    minDuration: 2.0,
    maxDuration: 4.5,
    vibes: ['editorial', 'rugged', 'architectural', 'minimal'],
    bestFor: ['reels', 'vertical-brand', 'outdoor', 'statement-close'],
    description:
      'Balanced 2-column dark mottled charcoal end card pairing a stacked 3-line manifesto on the left against an accent divider and official client logo on the right.',
    howItWorks:
      'Splits the matte charcoal end card cleanly into a left stacked manifesto column and a right logo/brand sign-off separated by an accent hairline.',
    customizableControls: ['Headline (Manifesto)', 'Subline (Brand)', 'Tag', 'Logo PNG'],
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
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'kdp-roof-arrows',
    sourceLabel: 'Project 22 · Dual-Arrow',
    defaultDuration: 3.0,
    minDuration: 2.0,
    maxDuration: 4.5,
    vibes: ['minimal', 'editorial', 'luxury', 'architectural'],
    bestFor: ['clean-loop', 'design', 'architecture', 'modern-brand'],
    description:
      '8-ray white asterisk parts horizontally into opposing white arrows (→ ←) bracketing the official client logo, accent hairline, and crisp CTA before looping shut.',
    howItWorks:
      'Splits an 8-ray center asterisk into horizontal left/right bracket arrows framing the Logo PNG and CTA before collapsing smoothly for seamless loops.',
    customizableControls: ['Headline (Brand)', 'Subline', 'Tag (CTA)', 'Logo PNG'],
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
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'kdp-roof-nuptse',
    sourceLabel: 'Projects 15, 21 · Nuptse/WEAVE',
    defaultDuration: 3.2,
    minDuration: 2.2,
    maxDuration: 4.5,
    vibes: ['high-energy', 'rugged', 'industrial', 'direct-response'],
    bestFor: ['punchy-close', 'automotive', 'promo', 'hype-outro'],
    description:
      '16-cell photo & brand-color mosaic extinguishes in 5 rhythmic stepped waves into a sharp polarity flash unveiling the official client logo and CTA.',
    howItWorks:
      'Renders a 4×4 checkered photo/accent grid that steps out in 5 wave beats before flashing clean into the Logo PNG and brand sign-off.',
    customizableControls: ['Headline (Brand)', 'Subline', 'Tag (CTA)', '4 Client Photos', 'Logo PNG'],
    photoSlotsNeeded: 4,
    defaultHeadline: 'KRUGERSDORP PAINTING',
    defaultSubline: 'GET YOUR FREE QUOTE TODAY',
    defaultTag: 'CALL / WHATSAPP',
    defaultTransitionIn: 'seven-blade',
  },

  // =========================================================================
  // FULL-CATALOG EXPANSION (34 NEW MODULES -> 49/49 = 100% TEMPLATE COVERAGE)
  // =========================================================================

  {
    id: 'google-ix-drumroll',
    name: '3D Drum-Roll & Roman IX Countdown',
    shortName: '3D Drum-Roll',
    role: 'opener',
    category: 'kinetic-type',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'made-by-google-ix',
    sourceLabel: 'Project 02 · Made by Google IX',
    defaultDuration: 4.2,
    minDuration: 2.5,
    maxDuration: 8.0,
    vibes: ['minimal', 'architectural', 'luxury', 'high-energy'],
    bestFor: ['tech', 'keynote', 'launch', 'countdown', 'device', 'ai', 'product-event'],
    description:
      'Crisp keynote typography drum-roll morphing cleanly through brand lockups, rounded Gemini-style sparkle reveals, and geometric countdown staging.',
    howItWorks:
      'Delegates directly to the Project 02 keynote renderer (`renderGoogleFrame`) injecting your Brand Name, Headline, and Subline into its drum-roll and reveal sequence.',
    customizableControls: ['Headline (Product)', 'Subline (Brand)', 'Tag (Prefix)', 'Aspect 9:16 / 16:9'],
    photoSlotsNeeded: 0,
    defaultHeadline: 'NEXT GENERATION',
    defaultSubline: 'MADE BY STUDIO',
    defaultTag: 'KEYNOTE IX',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'autostore-crimson-morph',
    name: 'Inline Card Split & 10-Bar Crimson Morph',
    shortName: '10-Bar Morph',
    role: 'montage',
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'autostore-flow',
    sourceLabel: 'Project 06 · AutoStore Flow',
    defaultDuration: 4.4,
    minDuration: 2.6,
    maxDuration: 8.5,
    vibes: ['industrial', 'architectural', 'high-energy', 'editorial'],
    bestFor: ['logistics', 'tech', 'saas', 'automation', 'robotics', 'warehouse', 'enterprise'],
    description:
      'Inline headline text parts open for a live card morph, cascading into a 10-bar horizontal kinetic sweep and modular 5×5 warehouse grid reveal.',
    howItWorks:
      'Delegates to Project 06 (`renderAutoFrame`) mapping your Headline & Brand into its inline typographic split, 10-bar kinetic sweep, and modular bento lockup.',
    customizableControls: ['Headline (Hero Word)', 'Subline (Phrase)', 'Tag (Brand)'],
    photoSlotsNeeded: 0,
    defaultHeadline: 'PRECISION FLOW',
    defaultSubline: 'AUTOMATED AT SCALE',
    defaultTag: 'SYSTEMS',
    defaultTransitionIn: 'center-slit',
  },
  {
    id: 'minimal-particle-wave',
    name: '2D Physics Particle Wave & Fluid Tank',
    shortName: 'Particle Wave',
    role: 'opener',
    category: 'kinetic-type',
    renderTech: '2D Physics',
    sourceProjectId: 'minimal-kinetic',
    sourceLabel: 'Project 07 · Minimal Kinetic',
    defaultDuration: 4.5,
    minDuration: 2.5,
    maxDuration: 8.0,
    vibes: ['minimal', 'editorial', 'luxury', 'architectural'],
    bestFor: ['creative-studio', 'agency', 'design', 'minimal', 'brand-film', 'physics'],
    description:
      'Deterministic 2D particle physics wave, sloshing fluid tank, and falling sand hourglass choreography paired with ultra-clean minimal grotesque typography.',
    howItWorks:
      'Runs the deterministic 2D particle & fluid simulation from Project 07 (`renderMinimalFrame`) while injecting your Brand Word, Headline, and Subline.',
    customizableControls: ['Headline (Brand Word)', 'Subline (Quality Line)', 'Tag (Greeting)'],
    photoSlotsNeeded: 0,
    defaultHeadline: 'PURE MOTION',
    defaultSubline: 'CRAFTED IN EVERY FRAME',
    defaultTag: 'HELLO',
    defaultTransitionIn: 'barbell-wipe',
  },
  {
    id: 'dodge-diagonal-sun-poster',
    name: '61° Diagonal Sun Automotive Poster',
    shortName: 'Diagonal Poster',
    role: 'hero',
    category: 'product-auto',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'dodge-charger',
    sourceLabel: 'Project 09 · Dodge Charger Poster',
    defaultDuration: 4.2,
    minDuration: 2.6,
    maxDuration: 6.0,
    vibes: ['rugged', 'editorial', 'high-energy', 'industrial'],
    bestFor: ['automotive', 'muscle-car', 'poster', 'retro', 'motorsport', 'vehicle'],
    description:
      'Mustard-yellow and archival-paper poster sliced at an exact 61° diagonal with a radiating solar disc, oversized display lockup, and hero vehicle cutout.',
    howItWorks:
      'Delegates to Project 09 (`renderDodgeFrame`) compositing your uploaded vehicle/product photo inside its 61° diagonal editorial poster and solar sweep.',
    customizableControls: ['Headline (Brand Title)', 'Subline (Model)', 'Tag (Specs)', '2 Vehicle Photos'],
    photoSlotsNeeded: 2,
    defaultHeadline: 'CHARGER',
    defaultSubline: 'SCAT PACK EDITION',
    defaultTag: 'V8 PERFORMANCE',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'runva-ip67-forcefield',
    name: 'IP67 Waterproof Forcefield Dome',
    shortName: 'IP67 Forcefield',
    role: 'hook',
    category: 'product-auto',
    renderTech: '2D Physics',
    sourceProjectId: 'winchin-runva',
    sourceLabel: 'Project 11 · Runva IP67 Ad',
    defaultDuration: 3.8,
    minDuration: 2.4,
    maxDuration: 7.0,
    vibes: ['rugged', 'industrial', 'direct-response', 'high-energy'],
    bestFor: ['waterproof', 'ip67', 'winch', '4x4', 'durability', 'heavy-duty', 'protection'],
    description:
      '180 physics-driven water droplets surge across dark steel and deflect violently off an expanding glowing IP67 shockwave dome into a 3.6× product slam.',
    howItWorks:
      'Runs Project 11 (`renderWinchInAd2Frame`) with 180 deterministic water-repulsion particles, radial forcefield shockwave, and your product photo & offer copy.',
    customizableControls: ['Headline (Hook)', 'Subline (Product/Model)', 'Tag (Offer)', '1 Product Photo'],
    photoSlotsNeeded: 1,
    defaultHeadline: 'BUILT FOR EXTREMES.',
    defaultSubline: 'IP67 SEALED PROTECTION',
    defaultTag: 'FACTORY DIRECT',
    defaultTransitionIn: 'flash',
  },
  {
    id: 'overland-africa-poster',
    name: 'Built For Africa Archival Overland Poster',
    shortName: 'Overland Poster',
    role: 'hero',
    category: 'product-auto',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'winchin-overland',
    sourceLabel: 'Project 12 · Winch-In Overland',
    defaultDuration: 4.2,
    minDuration: 2.6,
    maxDuration: 7.5,
    vibes: ['rugged', 'editorial', 'direct-response', 'industrial'],
    bestFor: ['overland', 'camping', '4x4', 'africa', 'expedition', 'outdoor', 'adventure'],
    description:
      'Warm archival overland poster dissolving through a golden sun motif into wide gliding expedition typography, vintage film dust, and masked spec strip.',
    howItWorks:
      'Delegates to Project 12 (`renderWinchInAd3Frame`) across its sun-dissolve poster, gliding display type, and vintage dust layer with your photos and copy.',
    customizableControls: ['Headline (Poster Title)', 'Subline (Subtitle)', 'Tag (Spec Strip)', '2 Photos'],
    photoSlotsNeeded: 2,
    defaultHeadline: 'BUILT FOR AFRICA',
    defaultSubline: '60-SECOND EXPEDITION SETUP',
    defaultTag: 'ADR69 | IP67 | FIELD TESTED',
    defaultTransitionIn: 'center-slit',
  },
  {
    id: 'runva-13k-blade-kit',
    name: '7-Blade Architectural Wipe & Multi-Angle Kit',
    shortName: '7-Blade Kit',
    role: 'hero',
    category: 'product-auto',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'winchin-runva-13000',
    sourceLabel: 'Project 14 · Runva 13000LBS Kit',
    defaultDuration: 4.6,
    minDuration: 2.8,
    maxDuration: 8.5,
    vibes: ['industrial', 'rugged', 'direct-response', 'architectural'],
    bestFor: ['kit', 'hardware', 'winch', 'product-specs', 'bundle', '4x4', 'tools'],
    description:
      '7 symmetrical vertical architectural blades wipe open a multi-angle kit inspection showcasing hardware specs, price callout, and contact footer.',
    howItWorks:
      'Delegates to Project 14 (`renderRunva13kFrame`) mapping up to 5 uploaded client photos into its 7-blade architectural reveal and multi-angle product staging.',
    customizableControls: ['Headline (Hero Title)', 'Subline (Specs)', 'Tag (Offer/Price)', 'Up to 5 Photos'],
    photoSlotsNeeded: 4,
    defaultHeadline: '13000LBS HEAVY DUTY',
    defaultSubline: 'COMPLETE RECOVERY KIT',
    defaultTag: 'FACTORY DIRECT',
    defaultTransitionIn: 'seven-blade',
  },
  {
    id: 'runva-weave-logo-strobe',
    name: 'WEAVE Polarity Strobe & Slice-Glitch Monogram',
    shortName: 'WEAVE Strobe',
    role: 'outro',
    category: 'kinetic-type',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'winchin-runva-logo',
    sourceLabel: 'Project 15 · Runva WEAVE Logo',
    defaultDuration: 3.6,
    minDuration: 2.2,
    maxDuration: 7.2,
    vibes: ['high-energy', 'industrial', 'rugged', 'minimal'],
    bestFor: ['logo-sting', 'outro', 'glitch', 'polarity', 'monogram', 'ident'],
    description:
      'Rapid black/white/accent polarity strobe frames intersecting horizontal slice-glitch bars that snap into a bold centered brand monogram lockup.',
    howItWorks:
      'Runs Project 15 (`renderRunvaLogoFrame`) using your Brand Accent color for the custom foreground theme and injecting your brand/subline sting.',
    customizableControls: ['Headline (Brand Sting)', 'Subline', 'Accent Color'],
    photoSlotsNeeded: 0,
    defaultHeadline: 'HEAVY DUTY',
    defaultSubline: 'BUILT TO RECOVER',
    defaultTag: 'LOGO STING',
    defaultTransitionIn: 'flash',
  },
  {
    id: 'boesman-lc79-multiscreen',
    name: 'Boesman LC79 Full-House Multiscreen Build',
    shortName: 'LC79 Multiscreen',
    role: 'montage',
    category: 'product-auto',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'boesman-lc79-wagtail',
    sourceLabel: 'Project 17 · Boesman LC79 Full',
    defaultDuration: 4.5,
    minDuration: 2.6,
    maxDuration: 9.0,
    vibes: ['rugged', 'high-energy', 'editorial', 'industrial'],
    bestFor: ['4x4', 'custom-build', 'showreel', 'multiscreen', 'automotive', 'montage'],
    description:
      'High-octane multiscreen build reel cycling photo grids, bold accent bars, concentric cutouts, and kinetic build specs tuned for custom automotive showcases.',
    howItWorks:
      'Delegates to Project 17 (`renderWagtailFrame` in Boesman mode) styled live in your Brand Accent color and loaded with your custom photography.',
    customizableControls: ['Headline (Main Title)', 'Subline (Marquee)', 'Tag (Badge)', '4+ Client Photos', 'Accent Color'],
    photoSlotsNeeded: 4,
    defaultHeadline: 'BOESMAN LC79',
    defaultSubline: 'CUSTOM 4X4 BUILD',
    defaultTag: 'FULL HOUSE',
    defaultTransitionIn: 'flash',
  },
  {
    id: 'resistance-triptych-flash',
    name: '128 BPM Steel-Blue ↔ B&W LUT Triptych Flash',
    shortName: '128 BPM LUT Flash',
    role: 'montage',
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'illuzion-resistance',
    sourceLabel: 'Project 18 · ILLUZION Resistance',
    defaultDuration: 4.0,
    minDuration: 2.2,
    maxDuration: 7.5,
    vibes: ['high-energy', 'luxury', 'editorial', 'rugged'],
    bestFor: ['nightlife', 'festival', 'dj', 'event', 'concert', 'music', 'hype'],
    description:
      '128 BPM club/event flyer choreography flashing between crisp high-contrast B&W and tinted color-graded LUT photography across stacked cinema frames.',
    howItWorks:
      'Delegates to Project 18 (`renderResistanceFrame`) applying your Brand Accent as the LUT grade tint over your uploaded photos and event headline copy.',
    customizableControls: ['Headline (Artist/Event)', 'Subline (Date/Info)', 'Tag (Kicker)', '3+ Photos', 'Accent LUT'],
    photoSlotsNeeded: 3,
    defaultHeadline: 'MAIN STAGE LIVE',
    defaultSubline: 'SAT 28 NOV · DOORS 20:00',
    defaultTag: 'PRESENTS',
    defaultTransitionIn: 'flash',
  },
  {
    id: 'coke-zero-gold-effervescence',
    name: 'Obsidian & Champagne Gold Effervescent Hero',
    shortName: 'Gold Effervescence',
    role: 'hero',
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'coca-cola-zero-caffeine',
    sourceLabel: 'Project 23 · Coca-Cola Zero',
    defaultDuration: 4.5,
    minDuration: 2.6,
    maxDuration: 9.0,
    vibes: ['luxury', 'minimal', 'editorial', 'high-energy'],
    bestFor: ['beverage', 'drinks', 'nightlife', 'luxury-fmcg', 'gold', 'evening', 'premium'],
    description:
      'Deep obsidian velvet stage laced with rising metallic champagne-gold micro-bubbles, sleek specular highlights, and refined luxury product typography.',
    howItWorks:
      'Delegates to Project 23 (`renderCokeZeroFrame`) mapping your Headline, Subline, and Tag into its golden effervescent obsidian staging.',
    customizableControls: ['Headline (Hero Title)', 'Subline (Subtitle)', 'Tag (Tagline)', 'Aspect 9:16 / 16:9'],
    photoSlotsNeeded: 0,
    defaultHeadline: 'ZERO COMPROMISE',
    defaultSubline: 'CRAFTED FOR THE NIGHT',
    defaultTag: 'PURE TASTE · ZERO BUZZ',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'softwarewow-marquee-fan',
    name: 'Mesh Gradient, 20-Card Marquee & Fan Deck',
    shortName: 'Marquee Fan Deck',
    role: 'montage',
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'softwarewow-reel',
    sourceLabel: 'Project 24 · SoftwareWOW Reel',
    defaultDuration: 4.8,
    minDuration: 2.8,
    maxDuration: 9.0,
    vibes: ['high-energy', 'editorial', 'luxury', 'architectural'],
    bestFor: ['saas', 'software', 'app', 'digital-agency', 'ui-showcase', 'startup', 'web'],
    description:
      'Luminous fluid mesh gradient sweeping into a dense 20-card scrolling showcase marquee and fanning UI/portfolio cards with bold italic editorial accents.',
    howItWorks:
      'Delegates to Project 24 (`renderSoftwareWowFrame`) tinting its fluid mesh gradient with your Brand Accent/Dark colors and loading your uploaded shots into the card deck.',
    customizableControls: ['Headline', 'Subline', 'Tag (Brand)', 'Client UI/Photo Cards', 'Gradient Accent'],
    photoSlotsNeeded: 4,
    defaultHeadline: 'OUTSTANDING DIGITAL',
    defaultSubline: 'BUILT TO STAND OUT',
    defaultTag: 'SOFTWARE STUDIO',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'kdp-clean-seal-parallax',
    name: 'Dimensional Slits & 3×3 Parallax Wall',
    shortName: '3×3 Parallax Wall',
    role: 'split',
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'kdp-clean-seal-paint',
    sourceLabel: 'Project 28 · KDP Clean·Seal·Paint',
    defaultDuration: 4.5,
    minDuration: 2.8,
    maxDuration: 9.0,
    vibes: ['architectural', 'direct-response', 'editorial', 'minimal'],
    bestFor: ['cleaning', 'roof', 'painting', '3-step-service', 'home-services', 'contractors'],
    description:
      'Curved search launch cuts into dimensional vertical image slits and a 3×3 parallax proof wall driving a crisp 3-beat service cadence (CLEAN · SEAL · PAINT).',
    howItWorks:
      'Delegates to Project 28 (`renderKdpCleanSealFrame`) injecting your Brand Color, 3-beat headline words, and uploaded client project photos into the 3×3 parallax grid.',
    customizableControls: ['Headline (3-Beat Words)', 'Subline (Search/Tagline)', 'Tag', '4+ Client Photos', 'Brand Accent'],
    photoSlotsNeeded: 4,
    defaultHeadline: 'CLEAN · SEAL · PAINT',
    defaultSubline: 'ROOF RESTORATION EXPERTS',
    defaultTag: 'FREE QUOTE',
    defaultTransitionIn: 'center-slit',
  },
  {
    id: 'power-of-light-orb-slit',
    name: 'Master Orb & RGB Chromatic Volumetric Slit',
    shortName: 'Chromatic Orb',
    role: 'opener',
    category: 'kinetic-type',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'power-of-light',
    sourceLabel: 'Project 29 · Power of Light',
    defaultDuration: 4.5,
    minDuration: 2.6,
    maxDuration: 8.5,
    vibes: ['luxury', 'minimal', 'editorial', 'architectural'],
    bestFor: ['lighting', 'optics', 'vision', 'design-film', 'atmosphere', 'cinematic', 'luxury'],
    description:
      'R=187px luminous master orb breathing across obsidian void before slicing open a volumetric RGB chromatic light slit and poetic minimal phrases.',
    howItWorks:
      'Delegates to Project 29 (`renderPowerOfLightFrame`) driving its radial optical orb, RGB spectral dispersion slit, and choreographed typographic phrases.',
    customizableControls: ['Headline (Phrase 1)', 'Subline (Phrase 2)', 'Tag (URL/Brand)'],
    photoSlotsNeeded: 0,
    defaultHeadline: 'THE POWER OF LIGHT',
    defaultSubline: 'DESIGNED TO INSPIRE',
    defaultTag: 'STUDIO.COM',
    defaultTransitionIn: 'chromatic-slit',
  },
  {
    id: 'any-case-orbital-ring',
    name: '3D Occluded Dual-Lobe Obsidian Tile Ring',
    shortName: 'Orbital Tile Ring',
    role: 'hook',
    category: 'kinetic-type',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'any-case-orbit',
    sourceLabel: 'Project 30 · Any Case Orbit',
    defaultDuration: 4.2,
    minDuration: 2.4,
    maxDuration: 8.0,
    vibes: ['minimal', 'luxury', 'architectural', 'editorial'],
    bestFor: ['accessories', 'cases', 'tech-minimal', 'orbit', 'brand-mantra', 'product-hook'],
    description:
      '3D-projected obsidian bevel tiles orbit in a dual-lobe figure-eight ring with live front/back Z-occlusion weaving around a brushed silver arrow and clean copy.',
    howItWorks:
      'Delegates to Project 30 (`renderAnyCaseFrame`) running Z-sorted 3D orbital projection in pure Canvas 2D with your custom Headline, Subline, and Watermark.',
    customizableControls: ['Headline (Phrase 1)', 'Subline (Phrase 2)', 'Tag (Watermark)'],
    photoSlotsNeeded: 0,
    defaultHeadline: 'BUILT FOR EVERY MOMENT',
    defaultSubline: 'ANY CASE. ANYWHERE.',
    defaultTag: 'SIGNATURE SERIES',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'rico-swiss-glyph-zoom',
    name: 'Swiss Matte Wall & 2.45× Glyph Zoom Pan',
    shortName: 'Swiss Glyph Zoom',
    role: 'montage',
    category: 'editorial-photo',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'rico-showcase-08',
    sourceLabel: 'Project 31 · Rico Showcase 08',
    defaultDuration: 4.6,
    minDuration: 2.6,
    maxDuration: 9.0,
    vibes: ['editorial', 'minimal', 'architectural', 'luxury'],
    bestFor: ['design-studio', 'agency', 'swiss-grid', 'posters', 'branding', 'creative-reel'],
    description:
      'Swiss matte gallery wall combining crisp poster vignettes, floating message bubble, and a sweeping 2.45× giant glyph zoom pan across bold editorial typography.',
    howItWorks:
      'Delegates to Project 31 (`renderRicoShowcaseFrame`) populating its poster wall and typographic zoom with your Brand Wordmark, Headline, and uploaded portfolio shots.',
    customizableControls: ['Headline (Showcase Title)', 'Subline (Poster Copy)', 'Tag (Wordmark)', '3+ Portfolio Photos'],
    photoSlotsNeeded: 3,
    defaultHeadline: 'DESIGN THAT GROWS',
    defaultSubline: 'BRAND · MOTION · PRINT',
    defaultTag: 'STUDIO 08',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'atc-six-sign-diagnostic',
    name: '6-Sign Rounded Diagnostic Feature Grid',
    shortName: '6-Sign Diagnostic',
    role: 'montage',
    category: 'product-auto',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'atc-signs-showcase',
    sourceLabel: 'Project 32 · Alberton Tyre Clinic',
    defaultDuration: 4.8,
    minDuration: 2.8,
    maxDuration: 9.0,
    vibes: ['direct-response', 'editorial', 'architectural', 'industrial'],
    bestFor: ['tyres', 'clinic', 'checklist', '6-signs', 'automotive-service', 'maintenance', 'inspection'],
    description:
      'Educational 6-point rounded diagnostic card grid stepping crisply through inspection warning signs before landing on a clean service-clinic contact card.',
    howItWorks:
      'Delegates to Project 32 (`renderAtcSignsFrame`) mapping your uploaded service photos and diagnostic title into its 6-sign educational grid.',
    customizableControls: ['Headline (Subtitle)', 'Subline (Brand)', 'Tag (CTA)', 'Up to 6 Photos'],
    photoSlotsNeeded: 4,
    defaultHeadline: '6 SIGNS YOU NEED A CHECK',
    defaultSubline: 'EXPERT SAFETY INSPECTION',
    defaultTag: 'BOOK TODAY',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'efs-chiaroscuro-rim-reveal',
    name: 'Pitch-Black Chiaroscuro Rim-Light Reveal',
    shortName: 'Rim-Light Reveal',
    role: 'hero',
    category: 'product-auto',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'efs-xtreme-studio',
    sourceLabel: 'Project 33 · EFS Xtreme Studio',
    defaultDuration: 4.2,
    minDuration: 2.5,
    maxDuration: 7.5,
    vibes: ['rugged', 'luxury', 'industrial', 'high-energy'],
    bestFor: ['suspension', 'shocks', 'hardware', '4x4', 'studio-lighting', 'dramatic-reveal'],
    description:
      'Dramatic pitch-black chiaroscuro studio sweep dragging a razor specular rim-light across heavy-duty hardware before locking crisp metallic branding.',
    howItWorks:
      'Delegates to Project 33 (`renderEfsXtremeFrame`) passing your uploaded product cutout through its chiaroscuro light sweep and bold metallic wordmark.',
    customizableControls: ['Headline (Brand Main)', 'Subline (Model)', 'Tag (Tagline)', '1 Product Cutout'],
    photoSlotsNeeded: 1,
    defaultHeadline: 'XTREME SERIES',
    defaultSubline: 'HEAVY DUTY SUSPENSION',
    defaultTag: 'ENGINEERED FOR TOUGH',
    defaultTransitionIn: 'chromatic-slit',
  },
  {
    id: 'aor-monogram-stroke-outro',
    name: 'Symmetric Stroke Dance & Monogram Unfold',
    shortName: 'Monogram Unfold',
    role: 'outro',
    category: 'kinetic-type',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'aor-logo-reveal',
    sourceLabel: 'Project 34 · AOR Logo Reveal',
    defaultDuration: 3.6,
    minDuration: 2.2,
    maxDuration: 6.5,
    vibes: ['architectural', 'rugged', 'minimal', 'luxury'],
    bestFor: ['logo-reveal', 'outro', 'monogram', 'brand-sting', 'automotive', 'studio-close'],
    description:
      'Precision geometric strokes dance symmetrically across dark obsidian and unfold center-outward into an architectural brand monogram and crisp subtitle.',
    howItWorks:
      'Delegates to Project 34 (`renderAorLogoFrame`) using your uploaded Logo PNG (if provided) plus custom Subtitle and Micro-Tag inside its symmetric stroke choreography.',
    customizableControls: ['Headline (Subtitle)', 'Tag (Micro Tag)', 'Logo PNG'],
    photoSlotsNeeded: 0,
    defaultHeadline: 'ABSOLUTE OFFROAD',
    defaultSubline: 'PRECISION ENGINEERING',
    defaultTag: 'EST. SOUTH AFRICA',
    defaultTransitionIn: 'center-slit',
  },
  {
    id: 'metal-cards-3d-pbr',
    name: 'Three.js 3D WebGL PBR Metal Cards',
    shortName: '3D Metal Cards',
    role: 'hero',
    category: '3d-webgl',
    renderTech: 'Three.js 3D WebGL',
    sourceProjectId: 'metal-cards-3d',
    sourceLabel: 'Project 35 · Metal Cards 3D',
    defaultDuration: 4.8,
    minDuration: 2.8,
    maxDuration: 9.8,
    vibes: ['luxury', 'architectural', 'minimal', 'industrial'],
    bestFor: ['fintech', 'metal-card', 'vip', 'membership', 'luxury', '3d', 'banking', 'gold'],
    description:
      'Real-time Three.js WebGL PBR brushed titanium, gold, and carbon-fiber 3D metal cards orbiting with dynamic studio environment reflections and engraved custom text.',
    howItWorks:
      'Renders live offscreen Three.js WebGL (`renderMetalCardsFrame`) with procedural PBR metallic normal/roughness maps and engraved custom Brand Name, Service Line & CTA.',
    customizableControls: ['Headline (Brand on Card)', 'Subline (Service Line)', 'Tag (CTA / URL)'],
    photoSlotsNeeded: 0,
    defaultHeadline: 'KHALAS METAL',
    defaultSubline: 'BESPOKE TITANIUM CARDS',
    defaultTag: 'CRAFT YOURS',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'variant-wheel-3d-canyon',
    name: 'Three.js 3D Mirrored Canyon Alloy Wheel',
    shortName: '3D Canyon Wheel',
    role: 'opener',
    category: '3d-webgl',
    renderTech: 'Three.js 3D WebGL',
    sourceProjectId: 'variant-wheel-3d',
    sourceLabel: 'Project 36 · Variant Wheel 3D',
    defaultDuration: 4.5,
    minDuration: 2.6,
    maxDuration: 6.7,
    vibes: ['luxury', 'rugged', 'high-energy', 'industrial'],
    bestFor: ['wheels', 'mags', 'rims', 'alloys', '3d', 'automotive', 'forged'],
    description:
      'Real-time Three.js WebGL sculptural 3D alloy wheel gliding out of a mirrored architectural light canyon with dynamic rim reflections and forged collection typography.',
    howItWorks:
      'Runs the singleton Three.js WebGL wheel engine (`renderVariantWheelFrame`) with custom Brand Name, Model Code, Collection Title, and optional custom wheel face texture.',
    customizableControls: ['Headline (Brand)', 'Subline (Collection)', 'Tag (Model Code)', 'Optional Wheel Photo'],
    photoSlotsNeeded: 1,
    defaultHeadline: 'VARIANT FORGED',
    defaultSubline: 'COLD-FORGED SERIES',
    defaultTag: 'EVO-10 · 20"',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'fuel-covert-dual-drop',
    name: 'Dual Alloy Mag Drop & Macro Half-Moon Spin',
    shortName: 'Dual Mag Drop',
    role: 'split',
    category: 'product-auto',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'fuel-covert-editorial',
    sourceLabel: 'Project 37 · Fuel Covert Editorial',
    defaultDuration: 4.4,
    minDuration: 2.6,
    maxDuration: 8.5,
    vibes: ['rugged', 'editorial', 'industrial', 'luxury'],
    bestFor: ['wheels', 'mags', 'rims', '4x4', 'editorial', 'automotive', 'macro'],
    description:
      'High-impact editorial wheel drop slamming dual alloy cutouts into frame before rolling into an oversized macro half-moon spoke spin over technical watermark grids.',
    howItWorks:
      'Delegates to Project 37 (`renderFuelCovertFrame`) driving dual-photo gravity drops and continuous macro wheel rotation with your Brand, Collection, and Watermark.',
    customizableControls: ['Headline (Brand)', 'Subline (Collection)', 'Tag (Watermark Code)', '2 Wheel/Product Photos'],
    photoSlotsNeeded: 2,
    defaultHeadline: 'FUEL COVERT',
    defaultSubline: 'MATTE ANTHRACITE',
    defaultTag: 'D694 · 17×9',
    defaultTransitionIn: 'shutter-blur-wipe',
  },
  {
    id: 'aline-destiny-laser-morph',
    name: 'Blueprint → Ink-to-Alloy Laser Morph & X-Ray',
    shortName: 'Laser X-Ray Morph',
    role: 'hero',
    category: 'product-auto',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'aline-destiny-showcase',
    sourceLabel: 'Project 38 · A-Line Destiny',
    defaultDuration: 4.6,
    minDuration: 2.8,
    maxDuration: 9.0,
    vibes: ['industrial', 'architectural', 'high-energy', 'luxury'],
    bestFor: ['blueprint', 'engineering', 'wheels', 'mags', 'cad', 'laser-scan', 'automotive'],
    description:
      'Obsidian CAD blueprint sweeps a glowing scanning laser bar that morphs technical linework live into photographic alloy metal with pulsing X-ray rim inspection.',
    howItWorks:
      'Delegates to Project 38 (`renderAlineDestinyFrame`) animating its scanning laser reveal and X-ray blueprint sweep with your Brand, Model, and Spec Bar copy.',
    customizableControls: ['Headline (Model)', 'Subline (Brand)', 'Tag (Fitment/Spec)', '2 Product Photos'],
    photoSlotsNeeded: 2,
    defaultHeadline: 'DESTINY FORGED',
    defaultSubline: 'A-LINE WHEELS',
    defaultTag: '18" · 19" · 20" FITMENT',
    defaultTransitionIn: 'chromatic-slit',
  },
  {
    id: 'orbital-collapse-supernova',
    name: 'Gravity Supernova 158-Particle N-Body Loop',
    shortName: 'Orbital Supernova',
    role: 'hook',
    category: 'kinetic-type',
    renderTech: '2D Physics',
    sourceProjectId: 'orbital-collapse-loop',
    sourceLabel: 'Project 39 · Orbital Collapse',
    defaultDuration: 4.3,
    minDuration: 2.4,
    maxDuration: 8.67,
    vibes: ['luxury', 'minimal', 'high-energy', 'architectural'],
    bestFor: ['sci-fi', 'space', 'physics', 'abstract', 'ambient', 'energy', 'reveal-beat'],
    description:
      '158-particle N-body gravitational accretion cloud spiraling violently inward into a singularity core before detonating in a glowing radial supernova wave.',
    howItWorks:
      'Simulates Project 39 (`renderOrbitalCollapseFrame`) gravitational accretion & shockwave physics with an optional clean centered title stamp from your Brand Kit.',
    customizableControls: ['Headline (Overlay Stamp)', 'Subline', 'Accent Halo'],
    photoSlotsNeeded: 0,
    defaultHeadline: 'GRAVITY',
    defaultSubline: 'SINGULARITY COLLAPSE',
    defaultTag: 'N-BODY LOOP',
    defaultTransitionIn: 'flash',
  },
  {
    id: 'hella-antares-52k-silk',
    name: 'Three.js 52,000 Silk Particles → 52-LED Ignition',
    shortName: '52k Silk LEDs',
    role: 'hero',
    category: '3d-webgl',
    renderTech: 'Three.js 3D WebGL',
    sourceProjectId: 'hella-antares-showcase',
    sourceLabel: 'Project 40 · HELLA Antares 52k',
    defaultDuration: 5.0,
    minDuration: 3.0,
    maxDuration: 10.0,
    vibes: ['luxury', 'rugged', 'industrial', 'high-energy'],
    bestFor: ['led', 'lightbar', '4x4', 'particles', '3d', 'webgl', 'lighting', 'night'],
    description:
      '52,000 real-time Three.js WebGL curl-noise silk particles coalesce out of pitch black to form a high-power LED lightbar before igniting a volumetric beam burst.',
    howItWorks:
      'Drives the GPU Three.js shader particle system (`renderHellaAntaresFrame`) through silk convergence into photographic LED ignition and lumen spec telemetry.',
    customizableControls: ['Headline (Model)', 'Subline (Brand)', 'Tag (Spec/Lumens)', '1 Product Photo'],
    photoSlotsNeeded: 1,
    defaultHeadline: 'ANTARES 20"',
    defaultSubline: 'HELLA LIGHTING',
    defaultTag: '12,000 LUMENS · 52 LEDS',
    defaultTransitionIn: 'chromatic-slit',
  },
  {
    id: 'stickman-10fps-walk',
    name: '10fps 5-Cel Hand-Drawn Stickman Walk Cycle',
    shortName: 'Stickman Walk',
    role: 'hook',
    category: 'character-news',
    renderTech: '10fps Cel',
    sourceProjectId: 'stickman-walk-loop',
    sourceLabel: 'Project 41 · Stickman Walk Loop',
    defaultDuration: 3.6,
    minDuration: 2.0,
    maxDuration: 8.0,
    vibes: ['minimal', 'editorial', 'direct-response'],
    bestFor: ['explainer', 'cartoon', 'stickman', 'storytelling', 'character', 'youtube', 'humor'],
    description:
      'Authentic strict-10fps 5-cel hand-drawn cartoon stickman strolling across warm paper with hand-wobbled ink boil, expressive arm swing, and story caption.',
    howItWorks:
      'Quantizes playback to authentic 10fps cartoon animation (`renderStickmanWalkFrame`) with subtle line-boil jitter and clean editorial headline overlay.',
    customizableControls: ['Headline (Story Hook)', 'Subline', 'Tag', 'Dark/Light Paper Theme'],
    photoSlotsNeeded: 0,
    defaultHeadline: 'HERE IS THE PROBLEM...',
    defaultSubline: 'LET US BREAK IT DOWN',
    defaultTag: 'EXPLAINER',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'sa-stickman-news-briefing',
    name: '10s Stickman Editorial News Briefing & Data Cards',
    shortName: 'Stickman Briefing',
    role: 'split',
    category: 'character-news',
    renderTech: '10fps Cel',
    sourceProjectId: 'sa-stickman-briefing',
    sourceLabel: 'Project 42 · SA Stickman Briefing',
    defaultDuration: 5.0,
    minDuration: 3.0,
    maxDuration: 10.0,
    vibes: ['editorial', 'direct-response', 'minimal'],
    bestFor: ['news', 'briefing', 'explainer', 'data', 'stats', 'education', 'commentary', 'stickman'],
    description:
      '3-beat illustrated stickman explainer & news briefing with podium announcements, vs-comparison lockups, boulder-weight stat metaphors, and live news ticker.',
    howItWorks:
      'Delegates to Project 42 (`renderSaBriefingFrame`) injecting your Channel Header, Headline, and Subline directly into its 3-beat illustrated explainer storyboard.',
    customizableControls: ['Headline (Caption Top)', 'Subline (Caption Bottom)', 'Tag (Channel Header)'],
    photoSlotsNeeded: 0,
    defaultHeadline: 'THE NUMBERS DO NOT LIE',
    defaultSubline: 'WHAT YOU NEED TO KNOW TODAY',
    defaultTag: 'DAILY BRIEFING',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'hello-flip-3d-prisms',
    name: 'Three.js 3D 5-Tier Flipping Text Prisms',
    shortName: '3D Flip Prisms',
    role: 'opener',
    category: '3d-webgl',
    renderTech: 'Three.js 3D WebGL',
    sourceProjectId: 'hello-flip-stack',
    sourceLabel: 'Project 43 · HELLO 3D Flip Stack',
    defaultDuration: 4.0,
    minDuration: 2.4,
    maxDuration: 6.0,
    vibes: ['minimal', 'high-energy', 'architectural', 'editorial'],
    bestFor: ['3d-type', 'kinetic-opener', 'greeting', 'launch', 'brand-statement', 'webgl'],
    description:
      'Real-time Three.js WebGL 5-tier stacked 3D geometric prisms rotating in staggered perspective waves to flip bold uppercase words across high-contrast faces.',
    howItWorks:
      'Renders live Three.js 3D cuboid prisms (`renderHelloFlipFrame`) with dynamic crisp canvas textures driven directly by your Headline, Subline, and Tag words.',
    customizableControls: ['Headline (Middle Hero Word)', 'Subline (Bottom Word)', 'Tag (Top Word)'],
    photoSlotsNeeded: 0,
    defaultHeadline: 'HELLO',
    defaultSubline: 'FUTURE',
    defaultTag: 'INTRODUCING',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'coming-soon-elastic-stretch',
    name: 'Variable-Width Elastic Kinetic Type Stretch',
    shortName: 'Elastic Stretch',
    role: 'hook',
    category: 'kinetic-type',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'coming-soon-stretch',
    sourceLabel: 'Project 44 · Coming Soon Stretch',
    defaultDuration: 3.6,
    minDuration: 2.0,
    maxDuration: 5.0,
    vibes: ['high-energy', 'minimal', 'editorial', 'luxury'],
    bestFor: ['coming-soon', 'teaser', 'drop', 'typography', 'fashion', 'launch', 'reel-hook'],
    description:
      'Rubber-band variable-width display typography snapping horizontally between ultra-condensed and extreme-extended scales with crisp Swiss micro-footer.',
    howItWorks:
      'Delegates to Project 44 (`renderComingStretchFrame`) driving spring-overshoot horizontal glyph scale distortion on your Top Line, Bottom Line, and Footer Tag.',
    customizableControls: ['Headline (Top Line)', 'Subline (Bottom Line)', 'Tag (Footer)'],
    photoSlotsNeeded: 0,
    defaultHeadline: 'COMING',
    defaultSubline: 'SOON',
    defaultTag: 'NEW DROP · 2026',
    defaultTransitionIn: 'horizontal-zip',
  },
  {
    id: 'coming-soon-3d-ribbons',
    name: 'Three.js 3D Intersecting Kinetic Text Ribbons',
    shortName: '3D Text Ribbons',
    role: 'opener',
    category: '3d-webgl',
    renderTech: 'Three.js 3D WebGL',
    sourceProjectId: 'coming-soon-ribbons',
    sourceLabel: 'Project 45 · Coming Soon Ribbons',
    defaultDuration: 4.2,
    minDuration: 2.4,
    maxDuration: 6.0,
    vibes: ['high-energy', 'luxury', 'editorial', 'minimal'],
    bestFor: ['3d-ribbons', 'teaser', 'fashion', 'drop', 'event', 'webgl', 'kinetic-opener'],
    description:
      'Two opposing Three.js WebGL 3D angled typography ribbons weaving across each other in deep perspective space with smooth continuous ticker scroll.',
    howItWorks:
      'Renders live Three.js 3D ribbon meshes (`renderComingRibbonsFrame`) with animated CanvasTexture marquees populated from your Headline, Subline, and Footer Handle.',
    customizableControls: ['Headline (Ribbon A Text)', 'Subline (Ribbon B Text)', 'Tag (Footer Handle)'],
    photoSlotsNeeded: 0,
    defaultHeadline: 'COMING SOON · NEW DROP ·',
    defaultSubline: 'LIMITED EDITION · STAY TUNED ·',
    defaultTag: '@YOURBRAND',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'maxxis-through-tyre-ribbon',
    name: 'Three.js 3D Ribbon Threaded Through Hollow Tyre',
    shortName: '3D Tyre Ribbon',
    role: 'hero',
    category: '3d-webgl',
    renderTech: 'Three.js 3D WebGL',
    sourceProjectId: 'maxxis-razr-ribbon',
    sourceLabel: 'Project 46 · Maxxis RAZR Ribbon',
    defaultDuration: 4.5,
    minDuration: 2.6,
    maxDuration: 6.5,
    vibes: ['rugged', 'high-energy', 'industrial', 'luxury'],
    bestFor: ['tyres', 'tires', '4x4', 'offroad', '3d-ribbon', 'hollow-cutout', 'automotive'],
    description:
      'Foreground/background depth-masked Three.js 3D kinetic text ribbon threading physically right through the hollow center of a photorealistic 4×4 tyre.',
    howItWorks:
      'Composites live Three.js WebGL ribbon back-pass → hollow tyre cutout → ribbon front-pass (`renderMaxxisRibbonFrame`) scrolling your custom Headline text.',
    customizableControls: ['Headline (3D Ribbon Scroll Text)', 'Subline', 'Tag'],
    photoSlotsNeeded: 0,
    defaultHeadline: 'BUILT FOR EVERY TERRAIN ·',
    defaultSubline: 'HEAVY DUTY GRIP',
    defaultTag: '3D THROUGH-CUTOUT',
    defaultTransitionIn: 'cut',
  },
  {
    id: 'royal-black-shutter-reel',
    name: '180° Shutter-Blur Typewriter & 4-Row Slot-Roll',
    shortName: 'Shutter Slot-Roll',
    role: 'hook',
    category: 'product-auto',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'royal-black-mile',
    sourceLabel: 'Project 47 · Royal Black Mile 15s',
    defaultDuration: 4.8,
    minDuration: 2.8,
    maxDuration: 10.0,
    vibes: ['editorial', 'minimal', 'direct-response', 'architectural'],
    bestFor: ['tyres', 'tires', 'touring', 'product-reel', 'swiss-type', 'shutter-blur'],
    description:
      'High-craft editorial product commercial pairing 180° directional shutter-blur kinetic typography, 4-row Swiss slot-roll stacks, and angled photorealistic tyre plates.',
    howItWorks:
      'Delegates to Project 47 (`renderRoyalMileFrame`) driving multi-pass directional shutter blur, 4-row typographic slot-rolls, and product plates with your copy & photos.',
    customizableControls: ['Headline (Brand/Hook)', 'Subline (Model/Payoff)', 'Tag (Specs)', 'Product Photos'],
    photoSlotsNeeded: 2,
    defaultHeadline: 'ROYAL BLACK',
    defaultSubline: 'ROYAL MILE TOURING',
    defaultTag: 'QUIET · WET GRIP · HIGH MILEAGE',
    defaultTransitionIn: 'shutter-blur-wipe',
  },
  {
    id: 'royal-mile-spec-explainer',
    name: 'Die-Cut Sticker Pop, 4× Groove Streams & Acoustic Wave',
    shortName: 'Tyre Spec HUD',
    role: 'hero',
    category: 'product-auto',
    renderTech: 'Canvas 2D',
    sourceProjectId: 'royal-mile-spec-reel',
    sourceLabel: 'Project 48 · Royal Mile Spec Reel',
    defaultDuration: 5.0,
    minDuration: 3.0,
    maxDuration: 10.0,
    vibes: ['industrial', 'editorial', 'direct-response', 'architectural'],
    bestFor: ['tyres', 'tires', 'specs', 'engineering', 'callout-hud', 'wet-grip', 'product-demo'],
    description:
      'Studio product spec breakdown featuring a crisp white die-cut sticker outline, 4× glowing cyan aquaplaning water streams, 5-frequency acoustic waveform, and 5-callout engineering HUD.',
    howItWorks:
      'Delegates to Project 48 (`renderRoyalSpecFrame`) animating animated cyan water-evacuation grooves, live acoustic sine-wave cancellation, and precision leader-line spec callouts.',
    customizableControls: ['Headline (Brand)', 'Subline (Model)', 'Tag (Outro Tagline)', 'Optional Cutout Photos'],
    photoSlotsNeeded: 2,
    defaultHeadline: 'ROYAL BLACK',
    defaultSubline: 'ROYAL MILE',
    defaultTag: 'THE ULTIMATE SUMMER TOURING TYRE',
    defaultTransitionIn: 'shutter-blur-wipe',
  },
  {
    id: 'fit-one-five-strobe-zip',
    name: '-11.5° Block-Italic 8-Strip Zip & 12.5Hz Strobe',
    shortName: 'Block-Italic Zip',
    role: 'opener',
    category: 'kinetic-type',
    renderTech: 'Vector Font',
    sourceProjectId: 'fit-one-five-kinetic',
    sourceLabel: 'Project 49 · Fit One Five Kinetic',
    defaultDuration: 4.8,
    minDuration: 2.6,
    maxDuration: 10.0,
    vibes: ['high-energy', 'industrial', 'rugged', 'direct-response'],
    bestFor: ['fitness', 'gym', 'sports', 'opener', 'strobe', 'kinetic-type', 'event', 'hype'],
    description:
      'Custom procedural -11.5° chamfered block-italic vector font with 8-strip horizontal zip transitions, 12.5Hz 3×3 strobe matrix, 5-row vertical stack echoes, and ink-blob polarity cut.',
    howItWorks:
      'Renders Project 49 (`renderFitOneFiveFrame`) custom path-drawn geometric block-italic typography with 8-strip scanline zips, dot-matrix accents, and organic ink-blob transitions.',
    customizableControls: ['Headline (Hero/Brand Words)', 'Subline (Sub-Words)', 'Tag (URL / City)'],
    photoSlotsNeeded: 0,
    defaultHeadline: 'FIT ONE FIVE',
    defaultSubline: 'COMMUNITY DRIVEN FITNESS',
    defaultTag: 'NASHVILLE · 2026',
    defaultTransitionIn: 'horizontal-zip',
  },
];

export function getWardrobeModuleById(id: string): WardrobeModule {
  return WARDROBE_MODULES.find((m) => m.id === id) ?? WARDROBE_MODULES[0];
}

export function getTotalRecipeDuration(scenes: MixSceneInstance[]): number {
  return Math.max(1, scenes.reduce((sum, s) => sum + Math.max(0.6, s.duration), 0));
}

export function getUniqueCoveredTemplateCount(): number {
  return new Set(WARDROBE_MODULES.map((m) => m.sourceProjectId)).size;
}
