import {
  ClientBrandKit,
  MixRecipe,
  MixSceneInstance,
  SceneRole,
  TransitionId,
  VibeTag,
  WARDROBE_MODULES,
  WardrobeModule,
} from './wardrobeRegistry';

export interface ClientBriefPreset {
  id: string;
  label: string;
  category: string;
  kit: ClientBrandKit;
}

export const CLIENT_BRIEF_PRESETS: ClientBriefPreset[] = [
  {
    id: 'kdp-roof-painting',
    label: 'Krugersdorp Painting · Roof Painting',
    category: 'Home Services / Before & After',
    kit: {
      brandName: 'Krugersdorp Painting',
      productOrService: 'Roof Painting & Waterproofing',
      briefText:
        'Show weathered fading roof tiles transformed through hydro-washing, waterproofing, and UV-stable acrylic roof coating across Krugersdorp and the West Rand. Clean architectural feel with clear before-and-after proof and a strong logo finish.',
      industry: 'Painting & Waterproofing',
      goal: 'before-after',
      vibe: 'architectural',
      offerText: 'FREE ON-SITE QUOTES',
      ctaText: 'BOOK YOUR ROOF INSPECTION',
      bgHex: '#EBEADD',
      darkHex: '#14171A',
      accentHex: '#C85A32',
      lightHex: '#FAF9F5',
      logoUrl: '/assets/aistudio/kdp_of_b0158fb0.png',
      audioEnergy: 'architectural',
    },
  },
  {
    id: 'boesman-lc79-drop',
    label: 'Absolute Offroad · Boesman LC79 Teaser',
    category: '4x4 Automotive / Launch Teaser',
    kit: {
      brandName: 'Absolute Offroad',
      productOrService: 'Boesman LC79 Custom 4x4 Build',
      briefText:
        'High-energy dark cinematic teaser revealing the upcoming Boesman Land Cruiser 79 custom offroad build. Needs fast cuts, rugged attitude, multi-angle showcase, and a dramatic COMING SOON reveal.',
      industry: 'Automotive & 4x4',
      goal: 'launch-teaser',
      vibe: 'rugged',
      offerText: 'COMING SOON',
      ctaText: 'FOLLOW THE BUILD',
      bgHex: '#0D0F12',
      darkHex: '#0A0B0E',
      accentHex: '#E11D48',
      lightHex: '#F8FAFC',
      logoUrl: null,
      audioEnergy: 'stomp-hype',
    },
  },
  {
    id: 'winchin-price-ambush',
    label: 'Winch-In · Bullbar Price Ambush',
    category: 'Direct Response / Price Drop',
    kit: {
      brandName: 'Winch-In',
      productOrService: 'Heavy-Duty 4x4 Steel Bullbars',
      briefText:
        'Aggressive scroll-stopping promo comparing overpriced R24,000 bullbars to our direct factory price of R14,999. High energy stomp hook, bold price drop reveal, and nationwide shipping CTA.',
      industry: '4x4 Accessories & Retail',
      goal: 'price-promo',
      vibe: 'direct-response',
      offerText: 'NOW ONLY R14,999',
      ctaText: 'SHOP FACTORY DIRECT',
      bgHex: '#F4F3EE',
      darkHex: '#121417',
      accentHex: '#EAB308',
      lightHex: '#FFFFFF',
      logoUrl: null,
      audioEnergy: 'stomp-hype',
    },
  },
  {
    id: 'ceramic-detail-showcase',
    label: 'Veloce Studio · Ceramic Coating Showcase',
    category: 'Luxury Service / Multi-Finish',
    kit: {
      brandName: 'Veloce Studio',
      productOrService: '9H Ceramic Paint Protection',
      briefText:
        'Minimal luxury editorial reel showcasing mirror-gloss ceramic coating, hydro-beading proof, 4 protection packages, and a clean studio sign-off for high-end car owners.',
      industry: 'Luxury Automotive Detailing',
      goal: 'product-showcase',
      vibe: 'luxury',
      offerText: '5-YEAR GLOSS WARRANTY',
      ctaText: 'RESERVE YOUR BAY',
      bgHex: '#0B0C10',
      darkHex: '#08090C',
      accentHex: '#3B82F6',
      lightHex: '#F8FAFC',
      logoUrl: null,
      audioEnergy: 'kinetic-shutter',
    },
  },
  {
    id: 'coca-cola-zero-caffeine',
    label: 'Coca-Cola · Zero Sugar Zero Caffeine',
    category: 'Beverage / Evening Luxury Spot',
    kit: {
      brandName: 'Coca-Cola',
      productOrService: 'Zero Sugar Zero Caffeine',
      briefText:
        'Sleek late-night obsidian black and metallic champagne gold commercial for Coca-Cola Zero Sugar Zero Caffeine. Highlight 0 calories, 0g sugar, and 0mg caffeine — all the iconic crisp Coca-Cola taste for evening relaxation, movies, and unwinding without the buzz.',
      industry: 'Beverage & Lifestyle',
      goal: 'product-showcase',
      vibe: 'luxury',
      offerText: '0g SUGAR · 0mg CAFFEINE',
      ctaText: 'ZERO WORRIES. ENJOY THE NIGHT.',
      bgHex: '#09090B',
      darkHex: '#09090B',
      accentHex: '#D8B25C',
      lightHex: '#FAF8F4',
      logoUrl: null,
      audioEnergy: 'sub-bass',
    },
  },
  {
    id: 'khalas-metal-3d',
    label: 'Khalas Metal · 3D WebGL VIP Cards',
    category: '3D WebGL / Fintech Luxury',
    kit: {
      brandName: 'Khalas Metal',
      productOrService: 'Bespoke Titanium & Gold Metal Cards',
      briefText:
        'Real-time 3D WebGL showcase featuring orbiting brushed titanium, gold, and carbon metal cards, 3D flipping prisms, and dramatic volumetric light slits for VIP private-banking clients.',
      industry: 'Luxury Fintech & Metal Cards',
      goal: '3d-webgl-flex',
      vibe: 'luxury',
      offerText: 'LASER ENGRAVED · 3D PBR',
      ctaText: 'DESIGN YOUR METAL CARD',
      bgHex: '#07080B',
      darkHex: '#060709',
      accentHex: '#D4AF37',
      lightHex: '#FAF8F4',
      logoUrl: null,
      audioEnergy: 'sub-bass',
    },
  },
  {
    id: 'royal-tyre-spec',
    label: 'Royal Black · Tyre Spec & 3D Ribbon',
    category: 'Automotive / Tyres & Wheels',
    kit: {
      brandName: 'Royal Black',
      productOrService: 'Royal Mile Summer Touring Tyre',
      briefText:
        'Crisp studio tyre showcase highlighting 4x aquaplaning grooves, 5-frequency silent cabin pitch, even belt wear, and a 3D kinetic ribbon threaded right through the hollow tyre cutout.',
      industry: 'Automotive Tyres & Wheels',
      goal: 'product-showcase',
      vibe: 'industrial',
      offerText: '70dB QUIET · 4× WET GROOVES',
      ctaText: 'FIND YOUR FITMENT',
      bgHex: '#121519',
      darkHex: '#0B0D10',
      accentHex: '#38BDF8',
      lightHex: '#F8FAFC',
      logoUrl: null,
      audioEnergy: 'kinetic-shutter',
    },
  },
  {
    id: 'sa-stickman-news',
    label: 'Daily Briefing · Stickman Explainer',
    category: 'Character / News & Data',
    kit: {
      brandName: 'SA Daily Brief',
      productOrService: '60-Second Economy & Policy Explainer',
      briefText:
        'Punchy 10fps hand-drawn stickman cartoon explainer breaking down complex headlines, vs-comparisons, and data stats with crisp visual storytelling and news-card pacing.',
      industry: 'Media, News & Education',
      goal: 'explainer-news',
      vibe: 'editorial',
      offerText: '3 KEY FACTS IN 10 SECONDS',
      ctaText: 'FOLLOW FOR DAILY BRIEFS',
      bgHex: '#F6F4EE',
      darkHex: '#151517',
      accentHex: '#E11D48',
      lightHex: '#FFFFFF',
      logoUrl: null,
      audioEnergy: 'architectural',
    },
  },
  {
    id: 'fit-one-five-opener',
    label: 'Fit One Five · Kinetic Strobe Opener',
    category: 'Kinetic Type / Fitness Hype',
    kit: {
      brandName: 'Fit One Five',
      productOrService: 'Community Driven Fitness Studio',
      briefText:
        'High-voltage black-and-white kinetic typography hype opener with -11.5° chamfered block-italic fonts, 8-strip horizontal zip cuts, 12.5Hz strobes, elastic type stretches, and ink-blob reveals.',
      industry: 'Fitness, Sports & Events',
      goal: 'kinetic-hype',
      vibe: 'high-energy',
      offerText: 'OPENING 2026 · NASHVILLE',
      ctaText: 'JOIN THE COMMUNITY',
      bgHex: '#000000',
      darkHex: '#000000',
      accentHex: '#FFFFFF',
      lightHex: '#FFFFFF',
      logoUrl: null,
      audioEnergy: 'stomp-hype',
    },
  },
];

export const GOAL_OPTIONS: { id: string; label: string; hint: string }[] = [
  { id: 'before-after', label: 'Before & After Proof', hint: 'Splits, grids & transformation reveals' },
  { id: 'price-promo', label: 'Price Drop / Special Offer', hint: 'Scroll-stop hook + bold offer slam' },
  { id: 'brand-awareness', label: 'Brand Craft & Authority', hint: 'Gallery pacing, clean curtains & trust' },
  { id: 'launch-teaser', label: 'Hype Launch / Coming Soon', hint: 'Fast kinetic montages & dramatic teaser' },
  { id: 'product-showcase', label: 'Product / Color Lineup', hint: 'Turntable, specs & macro hero proof' },
  { id: '3d-webgl-flex', label: '3D WebGL Hero Showcase', hint: 'Three.js metal cards, wheels, ribbons & 52k particles' },
  { id: 'explainer-news', label: 'Stickman Explainer & News', hint: '10fps cel characters, data cards & checklists' },
  { id: 'kinetic-hype', label: 'Kinetic Type & Strobe Hype', hint: 'Block-italic zips, elastic type & 3D prisms' },
];

export const VIBE_OPTIONS: { id: VibeTag; label: string }[] = [
  { id: 'architectural', label: 'Architectural' },
  { id: 'editorial', label: 'Editorial' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'rugged', label: 'Rugged' },
  { id: 'high-energy', label: 'High-Energy' },
  { id: 'direct-response', label: 'Direct Response' },
  { id: 'luxury', label: 'Luxury' },
  { id: 'industrial', label: 'Industrial' },
];

interface KeywordSignal {
  keywords: string[];
  boostModules: string[];
  reason: string;
}

const KEYWORD_SIGNALS: KeywordSignal[] = [
  {
    keywords: ['roof', 'paint', 'painter', 'painting', 'coat', 'coating', 'waterproof', 'tile', 'wall', 'house', 'home', 'estate', 'complex', 'vacant', 'krugersdorp'],
    boostModules: [
      'kdp-split-roof-exterior',
      'kdp-split-estates-vacant',
      'roller-curtain-intro',
      'dual-arrow-before-after',
      'four-col-grid-opener',
      'pac-four-tile-accordion',
      'charcoal-curtain-outro',
      'dual-column-endcard',
    ],
    reason: 'tailored for surface transformation and architectural finish proof',
  },
  {
    keywords: ['before', 'after', 'transform', 'restore', 'renovat', 'clean', 'wash', 'compare', 'detail'],
    boostModules: [
      'dual-arrow-before-after',
      'horizontal-band-slice',
      'four-col-grid-opener',
      'elastic-bento-proof',
      'arrow-bracket-outro',
    ],
    reason: 'engineered for instant side-by-side transformation contrast',
  },
  {
    keywords: ['price', 'r1', 'r2', 'r3', 'r4', 'r5', 'r9', '%', 'off', 'save', 'deal', 'special', 'discount', 'sale', 'promo', 'quote', 'free'],
    boostModules: [
      'stomp-word-hook',
      'barbell-price-drop',
      'macro-slam-product',
      'prompt-search-launch',
      'checkerboard-to-logo-outro',
    ],
    reason: 'built for direct-response stopping power and unmistakable offer clarity',
  },
  {
    keywords: ['4x4', 'offroad', 'bakkie', 'cruiser', 'lc79', 'hilux', 'bullbar', 'winch', 'car', 'auto', 'build', 'truck'],
    boostModules: [
      'stomp-word-hook',
      'three-panel-triptych',
      'concentric-mood-tunnel',
      'coming-soon-kinetic',
      'photo-knockout-headline',
      'hv-split-editorial-card',
      'checkerboard-to-logo-outro',
    ],
    reason: 'matches high-torque automotive pacing and multi-angle build energy',
  },
  {
    keywords: ['launch', 'coming soon', 'drop', 'teaser', 'soon', 'event', 'dj', 'night', 'party', 'reveal', 'new'],
    boostModules: [
      'stomp-word-hook',
      'coming-soon-kinetic',
      'polarity-wipe-marquee',
      'three-panel-triptych',
      'concentric-mood-tunnel',
      'checkerboard-to-logo-outro',
    ],
    reason: 'drives rapid anticipation and hype momentum toward a reveal',
  },
  {
    keywords: ['color', 'colour', 'swatch', 'range', 'lineup', 'package', 'options', 'finishes', 'collection', 'fashion', 'shoes', 'shirt', 'catalog', 'shop', 'store', 'audio', 'speaker', 'headphone', 'hi-fi'],
    boostModules: [
      'modular-editorial-carousel',
      'four-spoke-turntable',
      'pac-four-tile-accordion',
      'color-pillar-hero',
      'elastic-bento-proof',
      'asterisk-split-opener',
    ],
    reason: 'showcases multiple product variants and palette choices cleanly',
  },
  {
    keywords: ['luxury', 'premium', 'minimal', 'studio', 'architect', 'gallery', 'modern', 'sleek', 'design', 'clean', 'portfolio', 'agency', 'case study', 'index', 'reel', 'branding', 'identity', 'packaging', 'merch', 'lookbook', 'theatre', 'opera', 'art', 'paris', 'droste', 'poster', 'brutalist', 'concrete', 'urban', 'night', 'music', 'signal', 'moody', 'anime', 'fire', 'flame', 'zippo', 'lighter', 'cel', 'hand', 'battery', 'xerox', 'strobe', 'chalk', 'hilux', 'ranger', 'ignition', 'manga', 'drift', 'comic', 'phonk', 'tv', 'crt', 'forest', 'noise', 'options', 'surreal', 'documentary', 'news', 'border', 'passport', 'cash', 'crime', 'story', 'collage', 'court', 'siu', 'freeze', 'maumela', 'gavel', 'curator', 'justice', 'politics', 'history', 'mossel', 'mosselbay', 'pinnacle', 'dias', 'lighthouse', 'heritage', 'milkwood', 'pretoria', 'tshwane', 'jacaranda', 'union', 'mandela', 'rivonia', 'melrose'],
    boostModules: [
      'pretoria-history',
      'mossel-bay-history',
      'maumela-freeze-doc',
      'border-bust-doc',
      'power-plus-652-tv-forest',
      'power-plus-652-manga',
      'power-plus-652-xerox',
      'zippo-blue-flame',
      'brutalist-orb-signal',
      'theatre-droste-zoom',
      'spatial-exhibition-reel',
      'vertical-accordion-index',
      'modular-editorial-carousel',
      'asterisk-split-opener',
      'roller-curtain-intro',
      'swiss-statement-card',
      'pac-four-tile-accordion',
      'arrow-bracket-outro',
      'charcoal-curtain-outro',
    ],
    reason: 'preserves restrained editorial framing and high-trust studio typography',
  },
  {
    keywords: ['question', 'need', 'looking', 'search', 'problem', 'fix', 'leak', 'help', 'service'],
    boostModules: [
      'prompt-search-launch',
      'kdp-clean-seal-parallax',
      'hv-split-editorial-card',
      'elastic-bento-proof',
      'charcoal-curtain-outro',
    ],
    reason: 'opens by mirroring the exact question the customer types into search',
  },
  {
    keywords: ['3d', 'webgl', 'three', 'metal', 'card', 'titanium', 'gold', 'fintech', 'vip', 'prism', 'ribbon'],
    boostModules: [
      'metal-cards-3d-pbr',
      'hello-flip-3d-prisms',
      'coming-soon-3d-ribbons',
      'variant-wheel-3d-canyon',
      'hella-antares-52k-silk',
      'maxxis-through-tyre-ribbon',
      'power-of-light-orb-slit',
    ],
    reason: 'harnesses real-time Three.js 3D WebGL depth and specular PBR surfaces',
  },
  {
    keywords: ['tyre', 'tire', 'wheel', 'rim', 'mag', 'alloy', 'tread', 'groove', 'touring', 'fitment', 'clinic', 'suspension', 'shock'],
    boostModules: [
      'royal-mile-spec-explainer',
      'royal-black-shutter-reel',
      'maxxis-through-tyre-ribbon',
      'variant-wheel-3d-canyon',
      'fuel-covert-dual-drop',
      'aline-destiny-laser-morph',
      'atc-six-sign-diagnostic',
      'efs-chiaroscuro-rim-reveal',
      'aor-monogram-stroke-outro',
    ],
    reason: 'purpose-built for automotive tyres, alloy wheels, and precision engineering callouts',
  },
  {
    keywords: ['led', 'light', 'lumen', 'beam', 'lamp', 'optics', 'particle', 'silk', 'glow', 'night', 'space', 'gravity'],
    boostModules: [
      'hella-antares-52k-silk',
      'power-of-light-orb-slit',
      'orbital-collapse-supernova',
      'efs-chiaroscuro-rim-reveal',
      'coke-zero-gold-effervescence',
      'any-case-orbital-ring',
    ],
    reason: 'showcases volumetric optics, luminous particles, and chiaroscuro lighting drama',
  },
  {
    keywords: ['stickman', 'cartoon', 'explainer', 'news', 'briefing', 'policy', 'economy', 'data', 'stats', 'education', 'story', 'youtube', 'checklist', 'signs'],
    boostModules: [
      'stickman-10fps-walk',
      'sa-stickman-news-briefing',
      'atc-six-sign-diagnostic',
      'elastic-bento-proof',
      'minimal-particle-wave',
    ],
    reason: 'turns complex stories and data points into memorable illustrated explainers',
  },
  {
    keywords: ['fitness', 'gym', 'sport', 'strobe', 'kinetic', 'zip', 'workout', 'community', 'stretch', 'typography', 'type', 'hype', 'festival'],
    boostModules: [
      'fit-one-five-strobe-zip',
      'coming-soon-elastic-stretch',
      'coming-soon-3d-ribbons',
      'hello-flip-3d-prisms',
      'resistance-triptych-flash',
      'runva-weave-logo-strobe',
      'stomp-word-hook',
    ],
    reason: 'maximizes rhythmic kinetic typography and high-contrast strobe impact',
  },
  {
    keywords: ['saas', 'software', 'app', 'startup', 'automation', 'robotics', 'keynote', 'ai', 'tech', 'digital', 'web'],
    boostModules: [
      'google-ix-drumroll',
      'autostore-crimson-morph',
      'softwarewow-marquee-fan',
      'minimal-particle-wave',
      'any-case-orbital-ring',
      'rico-swiss-glyph-zoom',
    ],
    reason: 'delivers crisp product-keynote pacing and dense digital showcase cards',
  },
  {
    keywords: ['cola', 'coke', 'soda', 'bottle', 'drink', 'beverage', 'fizz', 'splash', 'liquid', 'pour', 'ribbon', 'refresh', 'zero sugar', 'noir', 'spy', 'heist', 'cartoon', 'cel'],
    boostModules: [
      'coke-noir-spy-heist',
      'coke-bottle-liquid-splash',
      'coke-zero-gold-effervescence',
      'color-pillar-hero',
      'polarity-wipe-marquee',
    ],
    reason: 'channels iconic carbonated bottle splashes, noir 3-color cel heist storytelling, and beverage brand lockups',
  },
  {
    keywords: ['winch', 'waterproof', 'ip67', 'overland', 'africa', 'recovery', 'kit', 'muscle', 'charger', 'bakkie', 'expedition'],
    boostModules: [
      'runva-ip67-forcefield',
      'overland-africa-poster',
      'runva-13k-blade-kit',
      'boesman-lc79-multiscreen',
      'dodge-diagonal-sun-poster',
      'runva-weave-logo-strobe',
      'aor-monogram-stroke-outro',
    ],
    reason: 'captures rugged 4x4 field proof, IP67 durability physics, and bold hardware staging',
  },
];

const GOAL_BLUEPRINTS: Record<
  string,
  {
    slots: SceneRole[];
    preferredModules: string[];
    transitionStyle: TransitionId[];
    summaryAngle: string;
  }
> = {
  'before-after': {
    slots: ['opener', 'split', 'hook', 'montage', 'split', 'outro'],
    preferredModules: [
      'roller-curtain-intro',
      'four-col-grid-opener',
      'dual-arrow-before-after',
      'swiss-statement-card',
      'pac-four-tile-accordion',
      'horizontal-band-slice',
      'charcoal-curtain-outro',
      'arrow-bracket-outro',
    ],
    transitionStyle: ['cut', 'shutter-pinch', 'cut', 'seven-blade', 'shutter-pinch', 'cut'],
    summaryAngle: 'a proof-first transformation arc pairing clean visual framing with sharp before-and-after splits',
  },
  'price-promo': {
    slots: ['opener', 'hero', 'split', 'montage', 'hero', 'outro'],
    preferredModules: [
      'stomp-word-hook',
      'prompt-search-launch',
      'macro-slam-product',
      'hv-split-editorial-card',
      'elastic-bento-proof',
      'barbell-price-drop',
      'checkerboard-to-logo-outro',
      'charcoal-curtain-outro',
    ],
    transitionStyle: ['cut', 'flash', 'center-slit', 'cut', 'barbell-wipe', 'seven-blade'],
    summaryAngle: 'a high-converting direct-response sequence built to freeze scrollers and slam home the offer',
  },
  'brand-awareness': {
    slots: ['opener', 'montage', 'hook', 'split', 'outro'],
    preferredModules: [
      'roller-curtain-intro',
      'asterisk-split-opener',
      'spatial-exhibition-reel',
      'vertical-accordion-index',
      'modular-editorial-carousel',
      'pac-four-tile-accordion',
      'swiss-statement-card',
      'color-pillar-hero',
      'dual-column-endcard',
      'charcoal-curtain-outro',
    ],
    transitionStyle: ['cut', 'cut', 'cut', 'center-slit', 'cut'],
    summaryAngle: 'a confident editorial rhythm that foregrounds craftsmanship, restraint, and brand authority',
  },
  'launch-teaser': {
    slots: ['opener', 'montage', 'hook', 'montage', 'hook', 'outro'],
    preferredModules: [
      'stomp-word-hook',
      'four-col-grid-opener',
      'three-panel-triptych',
      'photo-knockout-headline',
      'concentric-mood-tunnel',
      'coming-soon-kinetic',
      'checkerboard-to-logo-outro',
      'dual-column-endcard',
    ],
    transitionStyle: ['cut', 'flash', 'center-slit', 'flash', 'flash', 'seven-blade'],
    summaryAngle: 'a fast-escalating hype arc layering multi-frame kinetic depth into an unmistakable teaser climax',
  },
  'product-showcase': {
    slots: ['opener', 'montage', 'split', 'hero', 'outro'],
    preferredModules: [
      'asterisk-split-opener',
      'variant-wheel-3d-canyon',
      'spatial-exhibition-reel',
      'modular-editorial-carousel',
      'fuel-covert-dual-drop',
      'royal-mile-spec-explainer',
      'maxxis-through-tyre-ribbon',
      'four-spoke-turntable',
      'macro-slam-product',
      'arrow-bracket-outro',
      'aor-monogram-stroke-outro',
    ],
    transitionStyle: ['cut', 'cut', 'shutter-blur-wipe', 'chromatic-slit', 'cut'],
    summaryAngle: 'a tactile product showcase balancing gallery cards, spec HUD callouts, and 3D hero proof',
  },
  '3d-webgl-flex': {
    slots: ['opener', 'hook', 'hero', 'hero', 'outro'],
    preferredModules: [
      'hello-flip-3d-prisms',
      'variant-wheel-3d-canyon',
      'coming-soon-3d-ribbons',
      'orbital-collapse-supernova',
      'any-case-orbital-ring',
      'metal-cards-3d-pbr',
      'hella-antares-52k-silk',
      'maxxis-through-tyre-ribbon',
      'aor-monogram-stroke-outro',
      'charcoal-curtain-outro',
    ],
    transitionStyle: ['cut', 'chromatic-slit', 'cut', 'shutter-blur-wipe', 'center-slit'],
    summaryAngle: 'a flagship Three.js 3D WebGL showcase weaving PBR metallic surfaces, 52k particle clouds, and spatial typography',
  },
  'explainer-news': {
    slots: ['opener', 'hook', 'split', 'montage', 'outro'],
    preferredModules: [
      'minimal-particle-wave',
      'prompt-search-launch',
      'stickman-10fps-walk',
      'sa-stickman-news-briefing',
      'atc-six-sign-diagnostic',
      'elastic-bento-proof',
      'dual-column-endcard',
      'charcoal-curtain-outro',
    ],
    transitionStyle: ['cut', 'cut', 'center-slit', 'cut', 'cut'],
    summaryAngle: 'a crystal-clear illustrated explainer combining 10fps stickman storytelling with punchy data and checklist cards',
  },
  'kinetic-hype': {
    slots: ['opener', 'hook', 'montage', 'hook', 'outro'],
    preferredModules: [
      'fit-one-five-strobe-zip',
      'coming-soon-3d-ribbons',
      'hello-flip-3d-prisms',
      'coming-soon-elastic-stretch',
      'royal-black-shutter-reel',
      'resistance-triptych-flash',
      'softwarewow-marquee-fan',
      'runva-weave-logo-strobe',
      'checkerboard-to-logo-outro',
    ],
    transitionStyle: ['cut', 'horizontal-zip', 'ink-blob-cut', 'flash', 'horizontal-zip'],
    summaryAngle: 'a relentless kinetic typography assault stacking chamfered block-italics, elastic stretches, and high-frequency strobe cuts',
  },
};

function makeCleanWords(text: string): string[] {
  return text
    .replace(/[^a-zA-Z0-9\s&/-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter(Boolean);
}

function makeShortBrandTag(brandName: string): { left: string; right: string } {
  const words = makeCleanWords(brandName.toUpperCase());
  if (words.length >= 2) {
    return {
      left: words[0].slice(0, 8),
      right: words[1].slice(0, 8),
    };
  }
  const single = words[0] || 'BRAND';
  return {
    left: single.slice(0, 6),
    right: 'STUDIO',
  };
}

function makePunchyOneWord(productOrService: string, briefText: string, goal: string): string {
  const corpus = `${productOrService} ${briefText}`.toLowerCase();
  if (corpus.includes('roof') || corpus.includes('waterproof')) return 'SEALED.';
  if (corpus.includes('paint')) return 'COATED.';
  if (corpus.includes('ceramic') || corpus.includes('detail')) return 'MIRROR.';
  if (corpus.includes('4x4') || corpus.includes('offroad') || corpus.includes('lc79')) return 'BUILT.';
  if (corpus.includes('bullbar') || corpus.includes('steel') || corpus.includes('winch')) return 'FORGED.';
  if (goal === 'price-promo') return 'DIRECT.';
  if (goal === 'launch-teaser') return 'READY.';
  const words = makeCleanWords(productOrService.toUpperCase());
  return `${(words[0] || 'CRAFT').slice(0, 10)}.`;
}

function buildTailoredCopy(
  mod: WardrobeModule,
  kit: ClientBrandKit,
  slotIndex: number
): { headline: string; subline: string; tag: string } {
  const brand = (kit.brandName || 'YOUR BRAND').trim().toUpperCase();
  const product = (kit.productOrService || 'SIGNATURE SERVICE').trim().toUpperCase();
  const shortProduct = makeCleanWords(product).slice(0, 3).join(' ') || 'SIGNATURE WORK';
  const offer = (kit.offerText || 'FREE ON-SITE QUOTE').trim().toUpperCase();
  const cta = (kit.ctaText || 'BOOK TODAY').trim().toUpperCase();
  const punchWord = makePunchyOneWord(kit.productOrService, kit.briefText, kit.goal);
  const { left, right } = makeShortBrandTag(kit.brandName);

  switch (mod.id) {
    case 'roller-curtain-intro':
      return {
        headline: shortProduct,
        subline: brand,
        tag: kit.industry.toUpperCase() || 'SIGNATURE CRAFT',
      };
    case 'prompt-search-launch':
      return {
        headline: `BEST ${makeCleanWords(product).slice(0, 2).join(' ')} NEAR ME?`,
        subline: brand,
        tag: 'SEARCH INTENT',
      };
    case 'stomp-word-hook':
      return {
        headline:
          kit.goal === 'price-promo'
            ? `STOP PAYING DOUBLE`
            : `${shortProduct} DONE RIGHT`,
        subline: brand,
        tag: 'SCROLL STOPPER',
      };
    case 'four-col-grid-opener':
      return {
        headline: shortProduct,
        subline: brand,
        tag: '4-STAGE REVEAL',
      };
    case 'asterisk-split-opener':
      return {
        headline: shortProduct,
        subline: brand,
        tag: 'STUDIO OPEN',
      };
    case 'swiss-statement-card':
      return {
        headline: slotIndex <= 2 ? punchWord : 'FOREVER.',
        subline: '',
        tag: 'STATEMENT BEAT',
      };
    case 'coming-soon-kinetic':
      return {
        headline: offer.includes('SOON') ? offer : 'COMING SOON',
        subline: `${brand} · ${shortProduct}`,
        tag: 'LAUNCH TEASER',
      };
    case 'polarity-wipe-marquee':
      return {
        headline: shortProduct,
        subline: `${brand} · ${offer}`,
        tag: 'KINETIC BREAK',
      };
    case 'photo-knockout-headline':
      return {
        headline: punchWord.replace(/\.$/, ''),
        subline: shortProduct,
        tag: 'HERO IMPACT',
      };
    case 'dual-arrow-before-after':
      return {
        headline: 'BEFORE → AFTER',
        subline: shortProduct,
        tag: '50/50 PROOF',
      };
    case 'horizontal-band-slice':
      return {
        headline: shortProduct,
        subline: 'CLOSE-UP DETAIL PROOF',
        tag: 'DETAIL SLICE',
      };
    case 'color-pillar-hero':
      return {
        headline: brand,
        subline: shortProduct,
        tag: 'BRAND FRAME',
      };
    case 'hv-split-editorial-card':
      return {
        headline: shortProduct,
        subline: offer,
        tag: `FEATURE 0${slotIndex + 1}`,
      };
    case 'pac-four-tile-accordion':
      return {
        headline: left,
        subline: right,
        tag: '4-STEP PROCESS',
      };
    case 'three-panel-triptych':
      return {
        headline: shortProduct,
        subline: 'MULTI-ANGLE SHOWCASE',
        tag: 'TRIPTYCH',
      };
    case 'elastic-bento-proof':
      return {
        headline: 'PREP · PROTECT · FINISH',
        subline: `${shortProduct} | GUARANTEED QUALITY | ${offer}`,
        tag: '3-PILLAR PROOF',
      };
    case 'concentric-mood-tunnel':
      return {
        headline: punchWord,
        subline: brand,
        tag: 'OPTICAL CLIMAX',
      };
    case 'modular-editorial-carousel':
      return {
        headline: `${shortProduct} DEMANDS ATTENTION`,
        subline: shortProduct,
        tag: cta.length <= 16 ? cta : 'SHOP NOW',
      };
    case 'vertical-accordion-index':
      return {
        headline: `${brand} ${makeCleanWords(shortProduct)[0] || 'Index'}`,
        subline: shortProduct,
        tag: kit.industry || 'Selected Works',
      };
    case 'spatial-exhibition-reel':
      return {
        headline: brand,
        subline: shortProduct,
        tag: kit.industry || 'EXHIBITION',
      };
    case 'macro-slam-product':
      return {
        headline: shortProduct,
        subline: offer,
        tag: 'MACRO HERO',
      };
    case 'barbell-price-drop':
      return {
        headline: offer,
        subline: `${shortProduct} · ${cta}`,
        tag: 'DIRECT OFFER',
      };
    case 'four-spoke-turntable':
      return {
        headline: 'CHOOSE YOUR FINISH',
        subline: `${shortProduct} · 4 OPTIONS`,
        tag: 'LINEUP WHEEL',
      };
    case 'charcoal-curtain-outro':
    case 'arrow-bracket-outro':
    case 'checkerboard-to-logo-outro':
      return {
        headline: brand,
        subline: shortProduct,
        tag: cta || offer,
      };
    case 'dual-column-endcard':
      return {
        headline: `${shortProduct} BUILT TO LAST`,
        subline: brand,
        tag: cta || offer,
      };
    case 'metal-cards-3d-pbr':
      return {
        headline: brand,
        subline: shortProduct,
        tag: cta || offer,
      };
    case 'variant-wheel-3d-canyon':
    case 'fuel-covert-dual-drop':
    case 'aline-destiny-laser-morph':
      return {
        headline: brand,
        subline: shortProduct,
        tag: offer,
      };
    case 'hella-antares-52k-silk':
      return {
        headline: shortProduct,
        subline: brand,
        tag: offer,
      };
    case 'hello-flip-3d-prisms':
      return {
        headline: makeCleanWords(brand)[0] || 'HELLO',
        subline: makeCleanWords(shortProduct)[0] || 'FUTURE',
        tag: 'INTRODUCING',
      };
    case 'coming-soon-elastic-stretch':
      return {
        headline: makeCleanWords(offer)[0] || 'COMING',
        subline: makeCleanWords(offer)[1] || 'SOON',
        tag: brand,
      };
    case 'coming-soon-3d-ribbons':
      return {
        headline: `${brand} · ${shortProduct}`,
        subline: `${offer} · ${cta}`,
        tag: `@${brand.toLowerCase().replace(/[^a-z0-9]+/g, '')}`,
      };
    case 'maxxis-through-tyre-ribbon':
      return {
        headline: `${brand} · ${shortProduct}`,
        subline: offer,
        tag: cta,
      };
    case 'royal-black-shutter-reel':
    case 'royal-mile-spec-explainer':
      return {
        headline: brand,
        subline: shortProduct,
        tag: cta || offer,
      };
    case 'fit-one-five-strobe-zip':
      return {
        headline: brand,
        subline: shortProduct,
        tag: offer || cta,
      };
    case 'stickman-10fps-walk':
    case 'sa-stickman-news-briefing':
      return {
        headline: shortProduct,
        subline: offer,
        tag: brand,
      };
    case 'runva-weave-logo-strobe':
    case 'aor-monogram-stroke-outro':
      return {
        headline: brand,
        subline: shortProduct,
        tag: cta || offer,
      };
    default:
      return {
        headline: shortProduct,
        subline: brand,
        tag: offer,
      };
  }
}

function scoreModule(
  mod: WardrobeModule,
  kit: ClientBrandKit,
  preferredModules: string[],
  corpus: string,
  variantSeed: number
): { score: number; matchedReasons: string[] } {
  let score = 10;
  const matchedReasons: string[] = [];

  if (mod.vibes.includes(kit.vibe)) {
    score += 24;
    matchedReasons.push(`matches your ${kit.vibe} aesthetic`);
  }

  if (preferredModules.includes(mod.id)) {
    score += 22;
    matchedReasons.push(`proven structure for ${kit.goal.replace('-', ' ')} campaigns`);
  }

  for (const sig of KEYWORD_SIGNALS) {
    const hits = sig.keywords.filter((kw) => corpus.includes(kw));
    if (hits.length > 0 && sig.boostModules.includes(mod.id)) {
      score += 14 + Math.min(10, hits.length * 4);
      matchedReasons.push(sig.reason);
    }
  }

  for (const best of mod.bestFor) {
    const token = best.replace('-', ' ');
    if (corpus.includes(token) || corpus.includes(best)) {
      score += 12;
    }
  }

  // Deterministic remix offset so "Remix Outfit" explores fresh combinations
  if (variantSeed > 0) {
    let hash = variantSeed * 2654435761;
    for (let i = 0; i < mod.id.length; i++) {
      hash = (hash ^ mod.id.charCodeAt(i)) * 16777619;
    }
    const jitter = ((Math.abs(hash) % 100) / 100) * 28;
    score += jitter;
  }

  return { score, matchedReasons };
}

export function generateStyledRecipe(
  kit: ClientBrandKit,
  variantSeed = 0
): MixRecipe {
  const blueprint = GOAL_BLUEPRINTS[kit.goal] ?? GOAL_BLUEPRINTS['before-after'];
  const corpus = `${kit.brandName} ${kit.productOrService} ${kit.briefText} ${kit.industry} ${kit.offerText} ${kit.ctaText} ${kit.goal} ${kit.vibe}`.toLowerCase();

  const usedIds = new Set<string>();
  const scenes: MixSceneInstance[] = [];

  blueprint.slots.forEach((role, idx) => {
    const candidates = WARDROBE_MODULES.filter((m) => m.role === role);
    const ranked = candidates
      .map((mod) => ({
        mod,
        ...scoreModule(mod, kit, blueprint.preferredModules, corpus, variantSeed + idx * 3),
      }))
      .sort((a, b) => b.score - a.score);

    const pick = ranked.find((r) => !usedIds.has(r.mod.id)) ?? ranked[0];
    usedIds.add(pick.mod.id);

    const copy = buildTailoredCopy(pick.mod, kit, idx);
    const transitionIn: TransitionId =
      idx === 0
        ? 'cut'
        : blueprint.transitionStyle[idx] ?? pick.mod.defaultTransitionIn;

    const topReason =
      pick.matchedReasons[0] ??
      `adds clean ${pick.mod.role} contrast from ${pick.mod.sourceLabel}`;

    scenes.push({
      instanceId: `scene-${idx}-${pick.mod.id}-${Date.now().toString(36).slice(-4)}`,
      moduleId: pick.mod.id,
      duration: pick.mod.defaultDuration,
      headline: copy.headline,
      subline: copy.subline,
      tag: copy.tag,
      photoOffset: idx * 2,
      transitionIn,
      rationale: `Chosen from ${pick.mod.sourceLabel} because it ${topReason}.`,
    });
  });

  const totalSec = scenes.reduce((acc, s) => acc + s.duration, 0);
  const openerName = WARDROBE_MODULES.find((m) => m.id === scenes[0]?.moduleId)?.shortName ?? 'Opener';
  const outroName =
    WARDROBE_MODULES.find((m) => m.id === scenes[scenes.length - 1]?.moduleId)?.shortName ?? 'Outro';

  const directorSummary = `Styled a ${scenes.length}-scene (${totalSec.toFixed(
    1
  )}s) ${kit.vibe} outfit for ${kit.brandName}: ${blueprint.summaryAngle}. Opens with ${openerName} to hook viewers immediately, builds proof through the middle modules, and seals brand recall with ${outroName}.`;

  return {
    id: `recipe-${kit.brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'custom'}-${variantSeed}`,
    title: `${kit.brandName || 'Client'} · ${kit.productOrService || 'Custom Mix'}`,
    directorSummary,
    brandKit: { ...kit },
    scenes,
  };
}
