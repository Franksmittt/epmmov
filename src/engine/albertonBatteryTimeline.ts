import { ActDefinition } from './timeline';

export const ALBERTON_BATTERY_DURATION = 14.0; // 14.00s @ 60fps = 840 frames (12–15s sweet spot)
export const ALBERTON_BATTERY_TOTAL_FRAMES = 840;

export const ALBERTON_BATTERY_ACTS: ActDefinition[] = [
  {
    id: 'abm-act-1',
    number: '01',
    title: 'Elastic Squircle Drop & Hand Cursor Tap',
    start: 0.0,
    end: 2.65,
    summary:
      'Soft radial light-studio cyclorama. The matte-black ABM rounded squircle launches upward with vertical motion blur and spring settle beneath "Need a battery delivered in Alberton?", before the classic white pointing hand cursor glides in and taps it with a tactile press squish.',
    cameraSpec: 'Centered studio icon stage with elastic vertical launch & subtle motion blur',
    easingSpec: 'Spring overshoot launch + smooth bezier cursor glide + tactile 0.89x click squish',
    shapeSpec: 'Matte black 22%-radius squircle, crisp ABM monogram, classic outlined hand pointer',
    audioSpec: 'Minimalistic 110 BPM (Bar 60 @ 2:10.36) softly veiled at 1180 Hz → snaps wide open on the 2.18s click',
    swatches: [
      { name: 'Studio Cyclorama', hex: '#F4F4F4' },
      { name: 'Pure Obsidian', hex: '#08080A' },
      { name: 'Emergency Red', hex: '#E11D2E' },
    ],
  },
  {
    id: 'abm-act-2',
    number: '02',
    title: 'Squircle-to-Map Morph, Delivery Bakkie & GPS Radar Lock',
    start: 2.65,
    end: 7.1,
    summary:
      'The black squircle smoothly expands into a rounded map viewport as a crisp studio road shoots upward, a glowing emergency-red GPS pin sweeps its volumetric radar cone onto an approaching top-down white Alberton Battery Mart service bakkie, the road tilts 14° dynamically, and "Battery’s here!" pops cleanly before the window contracts away.',
    cameraSpec: 'Squircle-to-viewport morph + top-down 14° dynamic road rotation inside rounded clip',
    easingSpec: 'Quartic viewport expansion + smooth radar lock tracking + spring speech-bubble pop',
    shapeSpec: 'Sculpted top-down white bakkie, dashed studio road, volumetric emergency-red radar cone',
    audioSpec: 'Full 110 BPM bell/marimba peak (Bar 61–62) + subtle map swell, GPS sonar ping & bubble pop',
    swatches: [
      { name: 'Map Void', hex: '#050608' },
      { name: 'Studio Asphalt', hex: '#C6C7CA' },
      { name: 'Emergency Red', hex: '#E11D2E' },
    ],
  },
  {
    id: 'abm-act-3',
    number: '03',
    title: 'Minimalist Kinetic Statements & RGB Velocity Morphs',
    start: 7.1,
    end: 11.0,
    summary:
      'Three calm, unhurried 1.30-second statements on massive light-studio whitespace separated by crisp chromatic RGB split velocity snaps: "Delivered in Alberton." → "Fitted on the spot." → "Battery & alternator tested."',
    cameraSpec: 'Pure minimalist Apple/Uber typographic stage with subtle 0.14s RGB split morphs',
    easingSpec: '1.30s calm holds per phrase with tight horizontal chromatic snap transitions',
    shapeSpec: 'Clean geometric grotesque black typography centered in soft radial studio light',
    audioSpec: 'Minimalistic 110 BPM Bar 63–64 groove + delicate RGB-snap ticks → final track kick at 10.36s',
    swatches: [
      { name: 'Bright Studio', hex: '#FAFAFA' },
      { name: 'Silver Vignette', hex: '#DCDCDC' },
      { name: 'Jet Ink', hex: '#0B0C0E' },
    ],
  },
  {
    id: 'abm-act-4',
    number: '04',
    title: 'Polarity-Flip White Squircle Collapse & Pure Black Endcard',
    start: 11.0,
    end: 14.0,
    summary:
      'The entire light-white studio collapses inward over pure pitch black with a dreamy motion-blur bloom into a crisp white ABM squircle, which glides smoothly aside to unmask "Alberton Battery Mart — We come to you." and 28 St Columb Rd, New Redruth for a full calm finale hold.',
    cameraSpec: 'Full-screen white-to-squircle implosion on pure black + directional slide unmask',
    easingSpec: 'Quartic inward collapse with mid-motion edge bloom + silky slide & 1.75s stillness',
    shapeSpec: 'Inverted white 22%-radius ABM squircle + regular/italic white lockup on pure #000000',
    audioSpec: 'Track drums drop cleanly at 10.91s into its real 3s studio reverb outro tail over pure black',
    swatches: [
      { name: 'Pure Black', hex: '#000000' },
      { name: 'Inverted White', hex: '#F5F5F5' },
      { name: 'Cool Silver', hex: '#A1A6B0' },
    ],
  },
];

export interface AlbertonBatteryLayerFlags {
  studioPhotos: boolean;
  ambientColorWash: boolean;
  liveWaveforms: boolean;
  pillCloudBurst: boolean;
  selectionBox: boolean;
  brandStripFooter: boolean;
}

export const DEFAULT_ALBERTON_BATTERY_LAYERS: AlbertonBatteryLayerFlags = {
  studioPhotos: true,
  ambientColorWash: true,
  liveWaveforms: true,
  pillCloudBurst: true,
  selectionBox: true,
  brandStripFooter: true,
};

export interface AlbertonBatteryCustomCopy {
  brandName: string;
  hookLeft: string;
  hookRight: string;
  selectionLeft: string;
  selectionRight: string;
  punchLine1: string;
  punchLine2: string;
  addressLine: string;
  phoneNumber: string;
  directionNote: string;
  brandsLine: string;
  warrantyNote: string;
  primaryAccentHex: string;
  warmAccentHex: string;
}

export const DEFAULT_ALBERTON_BATTERY_COPY: AlbertonBatteryCustomCopy = {
  brandName: 'Alberton Battery Mart',
  hookLeft: 'Need a battery delivered',
  hookRight: 'in Alberton?',
  selectionLeft: 'Battery’s here!',
  selectionRight: 'Delivered in Alberton.',
  punchLine1: 'Fitted on the spot.',
  punchLine2: 'Battery & alternator tested.',
  addressLine: 'We come to you.',
  phoneNumber: '010 109 6211',
  directionNote: '28 St Columb Rd, New Redruth · Alberton',
  brandsLine: 'Willard · Exide · Enertec',
  warrantyNote: 'Up to 36-month warranty',
  primaryAccentHex: '#E11D2E',
  warmAccentHex: '#0B0C0E',
};

export function getActiveAlbertonBatteryAct(timeSec: number): ActDefinition {
  const t =
    ((timeSec % ALBERTON_BATTERY_DURATION) + ALBERTON_BATTERY_DURATION) %
    ALBERTON_BATTERY_DURATION;
  return (
    ALBERTON_BATTERY_ACTS.find((act) => t >= act.start && t < act.end) ??
    ALBERTON_BATTERY_ACTS[ALBERTON_BATTERY_ACTS.length - 1]
  );
}
