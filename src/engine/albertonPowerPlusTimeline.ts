import { ActDefinition } from './timeline';

export const ALBERTON_POWERPLUS_DURATION = 21.5; // 21.50s @ 60fps = 1,290 frames
export const ALBERTON_POWERPLUS_TOTAL_FRAMES = 1290;
export const ALBERTON_POWERPLUS_REFERENCE_URL =
  '/assets/aistudio/ca3b2129535b659c4bac5ca084b1e2cc_720w_fc0ab8fc.mp4';
export const ALBERTON_POWERPLUS_BATTERY_CUTOUT_URL = '/assets/power_plus_652_cutout.png';

export const ALBERTON_POWERPLUS_ACTS: ActDefinition[] = [
  {
    id: 'abm-pp-act-1',
    number: '01',
    title: 'Atmospheric Hook & Center Iris Portal',
    start: 0.0,
    end: 2.25,
    summary:
      'Deep atmospheric slate-obsidian gradient with soft studio light plumes. "Need a Battery?" blooms cleanly into sharp focus with emergency-red glow, dissolves stagger-stepped left-to-right, and pulls into a sleek dark center portal dot.',
    cameraSpec: 'Static atmospheric stage with micro-drift and center iris portal entrance',
    easingSpec: 'Staggered optical focus-pull + smooth left drift + portal swell',
    shapeSpec: 'Soft radial atmospheric gradient mesh, glowing grotesque type, obsidian portal circle',
    audioSpec: 'Deep atmospheric synth pad swell + crisp low-end portal pulse',
    swatches: [
      { name: 'Deep Obsidian', hex: '#080A0E' },
      { name: 'Steel Teal Mist', hex: '#143240' },
      { name: 'Emergency Red', hex: '#E11D2E' },
    ],
  },
  {
    id: 'abm-pp-act-2',
    number: '02',
    title: 'Floating Rim-Lit Power Plus 652 Card & Pulse Rings',
    start: 2.25,
    end: 5.25,
    summary:
      'A sleek 3D-tilted rim-lit showcase card swoops smoothly back from close-up into weightless hover as two concentric glowing halo rings breathe behind it—displaying the transparent studio cutout of the Power Plus 652 (12V 75Ah · 680 CCA · 24-Month Warranty) above a frosted glass spec card.',
    cameraSpec: 'Close-up 1.52x swoop-back → floating -5° to 0° hover → subtle close-in dive',
    easingSpec: 'Quintic zoom settle + dual concentric harmonic breathing + weightless 3D float',
    shapeSpec: 'Rim-lit glass bezel card, transparent Power Plus 652 cutout, frosted spec tray, dual halo circles',
    audioSpec: 'Sub-bass swoop drop + shimmering harmonic glass chord on battery reveal',
    swatches: [
      { name: 'Power Plus Gold', hex: '#FACC15' },
      { name: 'Emergency Red', hex: '#E11D2E' },
      { name: 'Rim Silver', hex: '#E5E7EB' },
    ],
  },
  {
    id: 'abm-pp-act-3',
    number: '03',
    title: 'Telemetry Rings, Midtronics Progress Bar & Camera Pan',
    start: 5.25,
    end: 14.35,
    summary:
      'Matte-obsidian studio with soft top-left spotlight sheen. Glowing 680 CCA Power ring draws cleanly, followed by a glossy emergency-red Midtronics Battery Test progress bar with sweeping diagonal glass reflection. The virtual camera then glides left-up for 24-Mo Warranty, pans right for Free Fitment, and pulls back centered displaying all three rings together.',
    cameraSpec: 'Continuous 2.5D virtual camera pan: Center → Up-Left → Right → Centered Master Pullback',
    easingSpec: 'Quartic camera glide + clockwise glowing arc sweeps + diagonal specular glass reflection',
    shapeSpec: 'Tri-ring neon telemetry arcs (Green / Gold / Red), frosted glass gauge card, animated load bar',
    audioSpec: 'Crisp minimalist 116 BPM dark-UI pulse + harmonic ring chimes + glassy pan whooshes',
    swatches: [
      { name: 'Healthy Green', hex: '#84CC16' },
      { name: 'Power Plus Gold', hex: '#FACC15' },
      { name: 'Emergency Red', hex: '#E11D2E' },
    ],
  },
  {
    id: 'abm-pp-act-4',
    number: '04',
    title: 'Alberton Map Iris & 3D Refracting Glass Slide-to-Call',
    start: 14.35,
    end: 18.85,
    summary:
      'A circular iris expands explosively from a glowing GPS dot into a tilted dark-mode street map of Alberton & New Redruth (Voortrekker Rd, St Columb Rd, Ring Rd East) with a sweeping red radar beam. A thick 3D liquid-glass capsule refracts the streets beneath it as a glowing red handset button slides right-to-left across 010 109 6211, morphing from red → amber → call-connected green.',
    cameraSpec: 'Circular iris reveal + -12° tilted dark urban map + magnified optical refraction inside 3D pill',
    easingSpec: 'Explosive iris expansion + smooth radar sweep + right-to-left slide-to-answer color morph',
    shapeSpec: 'Dark vector street grid, volumetric GPS beam, 3D liquid-glass refracting pill, morphing call orb',
    audioSpec: 'Iris expansion sweep + liquid glass pop + ascending call-connect glide chime',
    swatches: [
      { name: 'Night Map Charcoal', hex: '#0F1115' },
      { name: 'Emergency Red', hex: '#E11D2E' },
      { name: 'Call Connect Green', hex: '#22C55E' },
    ],
  },
  {
    id: 'abm-pp-act-5',
    number: '05',
    title: 'Bright Studio Iris Collapse & Alberton Battery Mart Finale',
    start: 18.85,
    end: 21.5,
    summary:
      'The dark street map collapses cleanly through a reverse circular iris onto a bright, airy luminous white-to-ice-sky studio canvas as the green call orb zips off-frame—unveiling the Power Plus 652 hero cutout, Alberton Battery Mart lockup, a bold emergency-red 010 109 6211 pill, and 28 St Columb Rd, New Redruth.',
    cameraSpec: 'Reverse circular iris wipe onto luminous studio white + crisp centered product CTA lockup',
    easingSpec: 'Fast crisp reverse iris + elastic product & contact pill settle + calm 1.9s hold',
    shapeSpec: 'Luminous ice-white backdrop, Power Plus 652 cutout, high-contrast red contact pill',
    audioSpec: 'Airy reverse iris whoosh + warm uplifting major-9 studio resolve chord',
    swatches: [
      { name: 'Luminous Studio', hex: '#F4F9FE' },
      { name: 'Emergency Red', hex: '#E11D2E' },
      { name: 'Jet Obsidian', hex: '#0B0C0F' },
    ],
  },
];

export interface AlbertonPowerPlusLayerFlags {
  batteryCutout: boolean;
  concentricRings: boolean;
  telemetryRings: boolean;
  progressBarCard: boolean;
  albertonStreetMap: boolean;
  glassCallCapsule: boolean;
}

export const DEFAULT_ALBERTON_POWERPLUS_LAYERS: AlbertonPowerPlusLayerFlags = {
  batteryCutout: true,
  concentricRings: true,
  telemetryRings: true,
  progressBarCard: true,
  albertonStreetMap: true,
  glassCallCapsule: true,
};

export interface AlbertonPowerPlusCustomCopy {
  hookLead: string;
  hookAccent: string;
  productTitle: string;
  productSpecsLine1: string;
  productSpecsLine2: string;
  ring1Label: string;
  ring2Label: string;
  ring3Label: string;
  progressTitle: string;
  progressValue: string;
  brandName: string;
  phoneNumber: string;
  addressLine: string;
  accentHex: string;
  goldAccentHex: string;
}

export const DEFAULT_ALBERTON_POWERPLUS_COPY: AlbertonPowerPlusCustomCopy = {
  hookLead: 'Need a',
  hookAccent: 'Battery?',
  productTitle: 'Power Plus 652',
  productSpecsLine1: '12V · 75Ah · 680 CCA · 24-Month Warranty',
  productSpecsLine2: 'Spill-Proof Lid · Delivered & Fitted in Alberton',
  ring1Label: '680 CCA Power',
  ring2Label: '24-Mo Warranty',
  ring3Label: 'Free Fitment',
  progressTitle: 'Midtronics Battery Test',
  progressValue: '100%',
  brandName: 'Alberton Battery Mart',
  phoneNumber: '010 109 6211',
  addressLine: '28 St Columb Rd, New Redruth · Alberton',
  accentHex: '#E11D2E',
  goldAccentHex: '#FACC15',
};

export function getActiveAlbertonPowerPlusAct(timeSec: number): ActDefinition {
  const t =
    ((timeSec % ALBERTON_POWERPLUS_DURATION) + ALBERTON_POWERPLUS_DURATION) %
    ALBERTON_POWERPLUS_DURATION;
  return (
    ALBERTON_POWERPLUS_ACTS.find((act) => t >= act.start && t < act.end) ??
    ALBERTON_POWERPLUS_ACTS[ALBERTON_POWERPLUS_ACTS.length - 1]
  );
}
