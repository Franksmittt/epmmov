import { ActDefinition } from './timeline';

// ============================================================================
// AS BROKERS CC (FSP 17273) · "BEFORE A CLAIM DOES" COMMERCIAL AD (18.60s)
// Frame-for-frame choreographed from the viral 3D macro phone rocket-out →
// glowing Z-depth notification detonation → shockwave blast → scrambled letter
// radar pivot → electric cyan blur slam → obsidian plasma orb + waveform +
// chromatic whip-pans + double-glass window → 10× hyper-zoom punchline finale.
// ============================================================================

export const AS_BROKERS_FPS = 60;
export const AS_BROKERS_DURATION = 18.6;
export const AS_BROKERS_TOTAL_FRAMES = Math.round(AS_BROKERS_DURATION * AS_BROKERS_FPS);

export const AS_BROKERS_REFERENCE_URL = '/assets/aistudio/Download_b05f5636.mp4';

export const AS_BROKERS_ACTS: ActDefinition[] = [
  {
    id: 'asb-act-1',
    number: '01',
    title: '3D Macro Rocket-Out · Claim Incoming',
    start: 0.0,
    end: 2.65,
    summary:
      'Launches from extreme macro close-up with a true 3D projective trapezoid smartphone pulling back at high speed above a deep floor shadow while "Claim Incoming" wave-flips in and whips overhead with motion blur.',
    cameraSpec: 'Extreme 2.9× macro pull-back → 55° projective 3D pitch-up → overhead whip-blur.',
    easingSpec: 'Aggressive exponential speed-ramp (0.16, 1, 0.3, 1) with per-letter wave settle.',
    shapeSpec: 'True perspective-warped OLED iPhone screen, beveled titanium lip, directional studio shadow.',
    audioSpec: 'Sub-whoosh launch + glassy harmonic ring pulse + crisp overhead air whip.',
    swatches: [
      { name: 'Studio White', hex: '#F9F9F7' },
      { name: 'Carbon Ink', hex: '#111216' },
      { name: 'AS Brokers Teal', hex: '#006B6B' },
      { name: 'Alert Crimson', hex: '#E13B3B' },
    ],
  },
  {
    id: 'asb-act-2',
    number: '02',
    title: '3D Z-Depth Notification Detonation & Shockwave',
    start: 2.65,
    end: 5.55,
    summary:
      '18 glowing mint-haloed commercial gap alerts slam past the camera lens in true 3D Z-depth as the camera dollies rapidly backward, shrinking the phone behind two-tone "Are you covered?" before a shockwave zoom-blur blasts to white.',
    cameraSpec: 'Rapid 3D Z-pullback through volumetric notification cloud + radial shockwave blast.',
    easingSpec: 'High-velocity near-camera fly-past + exponential shockwave distortion burst.',
    shapeSpec: 'Frosted glass cards with signature luminous emerald-mint outer halo glow & depth blur.',
    audioSpec: 'Accelerating stereo notification pings into a massive reverse riser & white-out shockwave.',
    swatches: [
      { name: 'Frosted Glass', hex: '#FFFFFF' },
      { name: 'Neon Mint Halo', hex: '#28F5B4' },
      { name: 'Electric Teal', hex: '#008B94' },
      { name: 'Urgent Coral', hex: '#EF4444' },
    ],
  },
  {
    id: 'asb-act-3',
    number: '03',
    title: 'Scrambled Radar Reveal → Electric Cyan Blur Slam',
    start: 5.55,
    end: 9.1,
    summary:
      'Over a luminous ice-cyan star-dot radar field, "Hidden Gaps" flickers in letter-by-letter in random order before "Not" locks left and "Anymore." slams in out of heavy electric cyan-blue blur, snapping razor-black before the hard void cut.',
    cameraSpec: 'Luminous mist drift + high-energy chromatic blur-to-sharp typographic snap.',
    easingSpec: 'Random-order per-glyph focus snap + steep velocity chromatic cool-down.',
    shapeSpec: 'Micro bokeh starfield, whisper-thin orbital arcs, two-stage electric-to-ink kinetic type.',
    audioSpec: 'Crystalline digital letter ticks + heavy bass-whoosh slam on "Anymore." into silence.',
    swatches: [
      { name: 'Ice Cyan Mist', hex: '#EEF8FF' },
      { name: 'Electric Cyan', hex: '#14B8C4' },
      { name: 'Jet Ink', hex: '#111216' },
      { name: 'AS Teal', hex: '#006B6B' },
    ],
  },
  {
    id: 'asb-act-4',
    number: '04',
    title: 'Obsidian Void · Plasma Orb, Waveform & Double-Glass UI',
    start: 9.1,
    end: 14.95,
    summary:
      '1-frame hard cut to velvet obsidian void: a pinpoint star ignites into a white-hot teal-sapphire plasma orb, an audio waveform morphs into staggered glowing "Market Survey", the orb swoops an S-curve around a typing "Since 1998" bubble, whip-pans through chromatic-blurred "Zero Blind Spots", and slides in the double-framed "Business Risk Review" window.',
    cameraSpec: 'S-curve orbital tracking + horizontal blur whip-pans + sliding double-glass UI stage.',
    easingSpec: '1-frame void snap, aggressive whip-pan streaks, staggered checklist arrival.',
    shapeSpec: 'White-hot crescent plasma orb + comet trail, live waveform bar, brushed-metal double-glass window.',
    audioSpec: 'Massive 808 sub-drop + 124 BPM dark tech-house pulse + stereo whip-pan slashes & glass UI clicks.',
    swatches: [
      { name: 'Velvet Obsidian', hex: '#04060A' },
      { name: 'Plasma Mint', hex: '#5EEAD4' },
      { name: 'Electric Cyan', hex: '#0EA5E9' },
      { name: 'AS Brokers Teal', hex: '#006B6B' },
    ],
  },
  {
    id: 'asb-act-5',
    number: '05',
    title: 'Shutter Flash, Blur Snap, 10× Zoom-Through & CTA',
    start: 14.95,
    end: AS_BROKERS_DURATION,
    summary:
      '2-frame silver shutter flash snaps to pure white: "Before a" locks black as "claim does." de-blurs out of heavy electric teal bloom, then hyper-zooms 10× straight through the lens into a bold kinetic AS Brokers CC (FSP 17273) & Free Business Risk Review contact finale.',
    cameraSpec: 'Shutter flash → optical focus snap → exponential 10× lens punch-through → kinetic brand lock.',
    easingSpec: 'Instant shutter cut → smooth focus lock → hyper-exponential 10× fly-through.',
    shapeSpec: 'Heavy blurred chromatic reveal, geometric AS emblem, razor teal laser wipe, oversized 011 954 6641.',
    audioSpec: 'Massive shutter slam + jet hyper-zoom whoosh into warm major-9th harmonic resolution.',
    swatches: [
      { name: 'Pure Studio White', hex: '#FFFFFF' },
      { name: 'Carbon Ink', hex: '#111216' },
      { name: 'AS Brokers Teal', hex: '#006B6B' },
      { name: 'Electric Cyan', hex: '#0EA5E9' },
    ],
  },
];

export interface AsBrokersLayerFlags {
  phone3D: boolean;
  notificationStorm: boolean;
  radarGrid: boolean;
  plasmaOrb: boolean;
  glassWindow: boolean;
  ctaFooter: boolean;
}

export const DEFAULT_AS_BROKERS_LAYERS: AsBrokersLayerFlags = {
  phone3D: true,
  notificationStorm: true,
  radarGrid: true,
  plasmaOrb: true,
  glassWindow: true,
  ctaFooter: true,
};

export interface AsBrokersCustomCopy {
  hookHeadline: string;
  callerName: string;
  callerSubtitle: string;
  stormQuestion: string;
  problemLine: string;
  problemSubline: string;
  pivotLine: string;
  darkFeatureLeft: string;
  darkFeatureAccent: string;
  insurerStrip: string;
  glassMetric: string;
  glassLabel: string;
  whipWord: string;
  windowTitle: string;
  pillar1: string;
  pillar2: string;
  pillar3: string;
  pillar4: string;
  punchlineDark: string;
  punchlineAccent: string;
  brandName: string;
  fspLine: string;
  ctaOffer: string;
  phoneNumber: string;
  whatsappNumber: string;
  website: string;
  accentHex: string;
  mintHex: string;
}

export const DEFAULT_AS_BROKERS_COPY: AsBrokersCustomCopy = {
  hookHeadline: 'Claim Incoming',
  callerName: 'Commercial Claim',
  callerSubtitle: 'connecting…',
  stormQuestion: 'Are you covered?',
  problemLine: 'Hidden Gaps',
  problemSubline: 'One uninsured claim can close a business.',
  pivotLine: 'Not Anymore.',
  darkFeatureLeft: 'Market',
  darkFeatureAccent: 'Survey',
  insurerStrip: 'Santam · Bryte · King Price · Independent Panel',
  glassMetric: 'Since 1998',
  glassLabel: 'AS Brokers CC · FSP 17273',
  whipWord: 'Zero Blind Spots',
  windowTitle: 'Business Risk Review',
  pillar1: 'Commercial & Fleet Cover',
  pillar2: 'Public & Cyber Liability',
  pillar3: 'Key Person & Buy-and-Sell',
  pillar4: 'Claims Advocacy & Annual Review',
  punchlineDark: 'Before a',
  punchlineAccent: 'claim does.',
  brandName: 'AS BROKERS',
  fspLine: 'Independent Business Insurance · FSP 17273',
  ctaOffer: 'Free Business Risk Review',
  phoneNumber: '011 954 6641',
  whatsappNumber: 'WhatsApp 066 227 6044',
  website: 'asbrokers.co.za',
  accentHex: '#006B6B',
  mintHex: '#5EEAD4',
};

export function getActiveAsBrokersAct(timeSec: number): ActDefinition {
  const t = ((timeSec % AS_BROKERS_DURATION) + AS_BROKERS_DURATION) % AS_BROKERS_DURATION;
  for (let i = AS_BROKERS_ACTS.length - 1; i >= 0; i--) {
    if (t >= AS_BROKERS_ACTS[i].start) return AS_BROKERS_ACTS[i];
  }
  return AS_BROKERS_ACTS[0];
}
