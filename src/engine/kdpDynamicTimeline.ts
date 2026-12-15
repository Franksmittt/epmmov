import { ActDefinition } from './timeline';

export const KDP_DYNAMIC_FPS = 60;
export const KDP_DYNAMIC_DURATION = 22.0;
export const KDP_DYNAMIC_TOTAL_FRAMES = Math.round(KDP_DYNAMIC_DURATION * KDP_DYNAMIC_FPS);

export const KDP_DYNAMIC_REFERENCE_URL =
  '/assets/aistudio/0726fd139a7c70358fbe20e944fd5a8b_23159501.mp4';

export const KDP_DYNAMIC_9X16_ACTS: ActDefinition[] = [
  {
    id: 'kdpdyn-act-1',
    number: '01',
    title: 'ROOFING & EXTERIOR · Zoom-Out Frame + Stacked Echo',
    start: 0.0,
    end: 4.55,
    summary:
      'Opens full-bleed on a half-coated Double Roman concrete tile roof in Krugersdorp with bold "ROOFING" before snapping back into a centered portrait frame over midnight indigo, then wipes horizontally into a newly painted facebrick-and-taupe boundary wall with italic "EXTERIOR" splitting into a stacked dual echo and punching full-bleed.',
    cameraSpec: 'Full-bleed → 71% centered portrait card over #0B0414–#00174A gradient → horizontal card wipe → punch-in.',
    easingSpec: 'Snappy cubic-bezier pull-back & punch-in locked to 122 BPM percussive hits.',
    shapeSpec: 'Sharp rectangular portrait frames with clean deep midnight-indigo mattes.',
    audioSpec: 'Crisp woodblock/rimshot percussive groove with tight sub-kick accents.',
    swatches: [
      { name: 'Midnight Obsidian', hex: '#0B0414' },
      { name: 'Royal Indigo', hex: '#00174A' },
      { name: 'Crisp White Type', hex: '#FFFFFF' },
      { name: 'Roof Charcoal', hex: '#2D3035' },
    ],
  },
  {
    id: 'kdpdyn-act-2',
    number: '02',
    title: 'WALL PREP & ESTATES · Offset Dual Collage + Navy Type Flip',
    start: 4.55,
    end: 9.15,
    summary:
      'Whip-cuts into a side-passage exterior wall showing crack-filler prep alongside a fresh first coat ("WALL PREP"), then splits into two diagonally offset sliding frames around "ESTATES" before punching full-bleed onto a freshly painted townhouse courtyard wall and palisade gate with a signature deep-navy typography flip.',
    cameraSpec: 'Upward whip transition → opposing offset dual-card slide → full-bleed punch → centered portrait pull-back.',
    easingSpec: 'Fast 0.30s whip-in with damped counter-sliding upper and lower collage cards.',
    shapeSpec: 'Upper-right & lower-left asymmetric photo plates framing centered bold display type.',
    audioSpec: 'Syncopated percussive stomp hits on each frame snap and color inversion.',
    swatches: [
      { name: 'Midnight Navy Ink', hex: '#001446' },
      { name: 'Sand Beige Plaster', hex: '#C7B69E' },
      { name: 'Royal Indigo', hex: '#00174A' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'kdpdyn-act-3',
    number: '03',
    title: 'SEALING · Diagonal Slash + 3-Layer Offset Echo Trail',
    start: 9.15,
    end: 13.85,
    summary:
      'Slashes in at a -13° diagonal tilt onto a freshly fiber-waterproofed concrete parapet roof deck ("SEALING"), snaps upright full-bleed, pulls back into the centered portrait frame, and blooms a stepped 3-layer offset depth-echo card trail behind the frame before snapping back cleanly.',
    cameraSpec: 'Tilted -13° rotational slash → upright snap → 3-layer stepped offset echo expansion & collapse.',
    easingSpec: 'Elastic spring-out echo separation synced to rhythmic beat pulses.',
    shapeSpec: '3 stepped rectangular card echoes trailing down-right over deep indigo.',
    audioSpec: 'Double-time hi-hat & rimshot roll driving the 3-layer echo bloom.',
    swatches: [
      { name: 'Waterproof Grey', hex: '#8F969E' },
      { name: 'Midnight Obsidian', hex: '#0B0414' },
      { name: 'Royal Indigo', hex: '#00174A' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'kdpdyn-act-4',
    number: '04',
    title: 'INTERIORS & PRECISION · 3-Column Panoramic Filmstrip + Hollow Type',
    start: 13.85,
    end: 17.65,
    summary:
      'Cuts full-bleed into a newly painted empty Krugersdorp bedroom with wide-tracked "I N T E R I O R S", then pulls back vertically into a sweeping 3-column horizontal panoramic filmstrip across all 6 Krugersdorp jobsites under giant hollow white-outlined "PRECISION" before zooming into the center panel as the type snaps solid.',
    cameraSpec: 'Full-bleed → 58%H horizontal 3-column sliding filmstrip → center-panel zoom punch.',
    easingSpec: 'Continuous eased horizontal filmstrip glide transitioning into a crisp zoom-in.',
    shapeSpec: 'Edge-to-edge 3-panel vertical slices with 2.5px hollow uppercase stroke typography.',
    audioSpec: 'Driving percussive build with clean snare snap on solid-type lock.',
    swatches: [
      { name: 'Warm Ivory Wall', hex: '#D8C7AE' },
      { name: 'Pure White Outline', hex: '#FFFFFF' },
      { name: 'Royal Indigo', hex: '#00174A' },
      { name: 'Midnight Obsidian', hex: '#0B0414' },
    ],
  },
  {
    id: 'kdpdyn-act-5',
    number: '05',
    title: 'KRUGERSDORP PAINTING · Tilted White Knockout + Midnight Lockup',
    start: 17.65,
    end: KDP_DYNAMIC_DURATION,
    summary:
      'Rotates in a stark pure-white sheet at -20° tilt revealing moving Krugersdorp photography through bold photo-masked knockout letters ("KRUGERSDORP"), punches briefly onto sunlit "PAINTING", and resolves cleanly on the midnight-indigo brand & phone lockup (KRUGERSDORP PAINTING · 076 471 9933).',
    cameraSpec: '-20° rotating white knockout sheet → whip flash → midnight-indigo brand endcard.',
    easingSpec: 'Swift rotational snap into dead-level knockout hold + clean fade lockup.',
    shapeSpec: 'Optical source-in photo-filled display typography on pure #FFFFFF sheet.',
    audioSpec: 'Final percussive sting + clean sub-bass resolve on brand lockup.',
    swatches: [
      { name: 'Pure White Sheet', hex: '#FFFFFF' },
      { name: 'Midnight Obsidian', hex: '#0B0414' },
      { name: 'Royal Indigo', hex: '#00174A' },
      { name: 'Clean Slate', hex: '#E5E7EB' },
    ],
  },
];

export const KDP_DYNAMIC_4X5_ACTS: ActDefinition[] = KDP_DYNAMIC_9X16_ACTS.map((act, idx) => ({
  ...act,
  id: `kdpdyn4x5-act-${idx + 1}`,
  cameraSpec: `Native 4:5 portrait feed geometry (zero cropping) — ${act.cameraSpec}`,
}));

export interface KdpDynamicLayerFlags {
  midnightBackdrop: boolean;
  echoCardTrails: boolean;
  horizontalFilmstrip: boolean;
  whiteKnockoutSheet: boolean;
}

export const DEFAULT_KDP_DYNAMIC_LAYERS: KdpDynamicLayerFlags = {
  midnightBackdrop: true,
  echoCardTrails: true,
  horizontalFilmstrip: true,
  whiteKnockoutSheet: true,
};

export interface KdpDynamicCustomCopy {
  word1: string;
  word2: string;
  word3: string;
  word4: string;
  word5: string;
  word6: string;
  word7: string;
  word8: string;
  word9: string;
  brandLine: string;
  contactLine: string;
  bgTopHex: string;
  bgBottomHex: string;
}

export const DEFAULT_KDP_DYNAMIC_COPY: KdpDynamicCustomCopy = {
  word1: 'ROOFING',
  word2: 'EXTERIOR',
  word3: 'WALL PREP',
  word4: 'ESTATES',
  word5: 'SEALING',
  word6: 'INTERIORS',
  word7: 'PRECISION',
  word8: 'KRUGERSDORP',
  word9: 'PAINTING',
  brandLine: 'KRUGERSDORP PAINTING',
  contactLine: '076 471 9933 · krugersdorppainting.co.za',
  bgTopHex: '#0B0414',
  bgBottomHex: '#00174A',
};

function resolveAct(acts: ActDefinition[], timeSec: number): ActDefinition {
  const t = ((timeSec % KDP_DYNAMIC_DURATION) + KDP_DYNAMIC_DURATION) % KDP_DYNAMIC_DURATION;
  for (let i = acts.length - 1; i >= 0; i--) {
    if (t >= acts[i].start) return acts[i];
  }
  return acts[0];
}

export const getActiveKdpDynamic9x16Act = (t: number) => resolveAct(KDP_DYNAMIC_9X16_ACTS, t);
export const getActiveKdpDynamic4x5Act = (t: number) => resolveAct(KDP_DYNAMIC_4X5_ACTS, t);
