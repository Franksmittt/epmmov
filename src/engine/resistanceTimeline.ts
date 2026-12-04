import { ActDefinition, TARGET_FPS } from './timeline';

export const RESISTANCE_DURATION = 22.333;
export const RESISTANCE_TOTAL_FRAMES = Math.round(RESISTANCE_DURATION * TARGET_FPS); // 1340 frames @ 60fps
export const RESISTANCE_BPM = 128;
export const RESISTANCE_BEAT_SEC = 60 / RESISTANCE_BPM; // 0.46875s per beat

// Dedicated Project 19 (Boesman LC79) Stomp Rock soundtrack grid:
// 78 BPM heavy stomp / 156 BPM double-time (1 bar = 3.077s, final hit at 25.39s, natural ring-out ends 28.00s)
export const BOESMAN_RESISTANCE_DURATION = 28.0;
export const BOESMAN_RESISTANCE_TOTAL_FRAMES = Math.round(
  BOESMAN_RESISTANCE_DURATION * TARGET_FPS
); // 1680 frames @ 60fps
export const BOESMAN_RESISTANCE_BPM = 78;

export type ResistanceColorRegime = 'iceBlue' | 'slate' | 'pureBW' | 'steelBlue';
export type ResistanceLayoutMode = 'full' | 'triptych3';

export type ResistancePlateKey =
  | 'vocal_open'
  | 'vocal_closeup'
  | 'dj_hands'
  | 'dj_back'
  | 'phone_crowd'
  | 'vocal_side_runway'
  | 'vocal_beam_hold'
  | 'bw_crowd_stage'
  | 'vocal_bw_front'
  | 'vocal_spin'
  | 'vocal_squat'
  | 'vocal_barricade'
  | 'crowd_drop_wide'
  | 'vocal_rear_truss'
  | 'rig_whip_up'
  | 'crowd_glow'
  | 'vocal_rear_light'
  | 'dj_knobs'
  | 'dj_led_wall'
  | 'crowd_phones'
  | 'vocal_runway_walk'
  | 'dj_side_clean'
  | 'vocal_vibe_dark'
  | 'stage_duo_wide'
  | 'finale_arm_raise'
  | 'finale_v_pose'
  | 'trip_crowd_wide'
  | 'trip_crowd_hands'
  | 'trip_runway_kneel'
  | 'trip_whip_blur'
  | 'trip_smoke_overhead'
  | 'trip_runway_back'
  | 'trip_crowd_wave'
  | 'trip_stage_sil'
  | 'trip_strobe_crowd';

export interface ResistanceShot {
  id: string;
  start: number;
  end: number;
  plate: ResistancePlateKey;
  layout: ResistanceLayoutMode;
  regime: ResistanceColorRegime;
  zoomFrom: number;
  zoomTo: number;
  panXFrom?: number;
  panXTo?: number;
  panYFrom?: number;
  panYTo?: number;
  whipBlur?: number; // 0..1 kinetic motion blur strength
  stutterFps?: number; // optional posterize-time stutter (e.g. 12fps)
  exposureBoost?: number; // subtle highlight gain
  slotGroup: number; // deterministic index when custom photos are injected
}

export interface ResistanceFlashEvent {
  time: number;
  duration: number;
  kind: 'strobe' | 'filmLeader30';
  intensity: number;
}

export interface ResistanceLayerFlags {
  footagePlates: boolean;
  triptychSplits: boolean;
  colorGrading: boolean;
  strobeFlashes: boolean;
  analogFilmDamage: boolean;
  kineticTypography: boolean;
  brandBadges: boolean;
  cameraRamps: boolean;
}

export const DEFAULT_RESISTANCE_LAYERS: ResistanceLayerFlags = {
  footagePlates: true,
  triptychSplits: true,
  colorGrading: true,
  strobeFlashes: true,
  analogFilmDamage: true,
  kineticTypography: true,
  brandBadges: true,
  cameraRamps: true,
};

export interface ResistanceCustomCopy {
  watermarkTitle: string;
  watermarkSub: string;
  openerTitle: string;
  featuringLabel: string;
  artistTitle: string;
  dateLine1: string;
  dateLine2: string;
  timeLine1: string;
  timeLine2: string;
  infoLine1: string;
  infoLine2: string;
  infoLine3: string;
  partnerName: string;
  ctaKicker: string;
  ctaBrandLeft: string;
  ctaBrandMid: string;
  ctaBrandRight: string;
  ctaAccentHex: string;
  gradeTintHex: string;
}

export const DEFAULT_RESISTANCE_COPY: ResistanceCustomCopy = {
  watermarkTitle: 'ILLUZION',
  watermarkSub: 'CLUB & KITCHEN',
  openerTitle: 'RESISTANCE',
  featuringLabel: 'FEATURING',
  artistTitle: 'ZEPHYRTONE',
  dateLine1: 'Saturday',
  dateLine2: '06/07',
  timeLine1: '8PM',
  timeLine2: 'ONWARDS',
  infoLine1: 'For Table Reservation:',
  infoLine2: '+91 9133343305, +91 9133343306',
  infoLine3: 'Road no 10, Jubilee Hills, Hyderabad:',
  partnerName: 'incognito',
  ctaKicker: 'GET TICKETS ONLY ON',
  ctaBrandLeft: 'book',
  ctaBrandMid: 'my',
  ctaBrandRight: 'show',
  ctaAccentHex: '#DF1827',
  gradeTintHex: '#6F98DC',
};

/**
 * Exact frame-verified cut sheet reconstructed from the 670-frame (30fps) forensic scan.
 */
export const RESISTANCE_SHOTS: ResistanceShot[] = [
  // ACT I — Ice Steel-Blue Intro & Rapid Strobe Montage (0.00s – 3.17s)
  {
    id: 's01-open',
    start: 0.0,
    end: 0.27,
    plate: 'vocal_open',
    layout: 'full',
    regime: 'iceBlue',
    zoomFrom: 1.0,
    zoomTo: 1.14,
    panYFrom: 0,
    panYTo: -14,
    whipBlur: 0.45,
    exposureBoost: 0.14,
    slotGroup: 0,
  },
  {
    id: 's02-closeup',
    start: 0.27,
    end: 1.4,
    plate: 'vocal_closeup',
    layout: 'full',
    regime: 'iceBlue',
    zoomFrom: 1.02,
    zoomTo: 1.12,
    panXFrom: -10,
    panXTo: 12,
    exposureBoost: 0.1,
    slotGroup: 1,
  },
  {
    id: 's03-dj-hands',
    start: 1.4,
    end: 1.6,
    plate: 'dj_hands',
    layout: 'full',
    regime: 'iceBlue',
    zoomFrom: 1.04,
    zoomTo: 1.12,
    whipBlur: 0.3,
    slotGroup: 2,
  },
  {
    id: 's04-dj-back',
    start: 1.6,
    end: 1.77,
    plate: 'dj_back',
    layout: 'full',
    regime: 'iceBlue',
    zoomFrom: 1.0,
    zoomTo: 1.08,
    slotGroup: 3,
  },
  {
    id: 's05-dj-side-1',
    start: 1.77,
    end: 1.97,
    plate: 'dj_side_clean',
    layout: 'full',
    regime: 'iceBlue',
    zoomFrom: 1.08,
    zoomTo: 1.15,
    panXFrom: 10,
    panXTo: -8,
    slotGroup: 4,
  },
  {
    id: 's06-phone-crowd',
    start: 1.97,
    end: 2.17,
    plate: 'phone_crowd',
    layout: 'full',
    regime: 'iceBlue',
    zoomFrom: 1.02,
    zoomTo: 1.1,
    slotGroup: 5,
  },
  {
    id: 's07-dj-decks',
    start: 2.17,
    end: 2.37,
    plate: 'dj_knobs',
    layout: 'full',
    regime: 'iceBlue',
    zoomFrom: 1.05,
    zoomTo: 1.14,
    whipBlur: 0.25,
    slotGroup: 6,
  },
  {
    id: 's08-vocal-side',
    start: 2.37,
    end: 2.6,
    plate: 'vocal_side_runway',
    layout: 'full',
    regime: 'iceBlue',
    zoomFrom: 1.02,
    zoomTo: 1.1,
    slotGroup: 7,
  },
  {
    id: 's09-beam-hold',
    start: 2.6,
    end: 3.17,
    plate: 'vocal_beam_hold',
    layout: 'full',
    regime: 'iceBlue',
    zoomFrom: 1.0,
    zoomTo: 1.09,
    exposureBoost: 0.14,
    slotGroup: 8,
  },

  // ACT II — Desaturated Slate & Pure B&W Triptych Build (3.17s – 6.30s)
  {
    id: 's10-trip-crowd-wide',
    start: 3.17,
    end: 3.33,
    plate: 'trip_crowd_wide',
    layout: 'triptych3',
    regime: 'slate',
    zoomFrom: 1.0,
    zoomTo: 1.06,
    slotGroup: 9,
  },
  {
    id: 's11-trip-crowd-hands',
    start: 3.33,
    end: 3.93,
    plate: 'trip_crowd_hands',
    layout: 'triptych3',
    regime: 'slate',
    zoomFrom: 1.0,
    zoomTo: 1.08,
    panXFrom: -8,
    panXTo: 8,
    stutterFps: 15,
    slotGroup: 10,
  },
  {
    id: 's12-trip-flash-dj',
    start: 3.93,
    end: 4.07,
    plate: 'dj_hands',
    layout: 'triptych3',
    regime: 'slate',
    zoomFrom: 1.06,
    zoomTo: 1.12,
    slotGroup: 11,
  },
  {
    id: 's13-bw-crowd',
    start: 4.07,
    end: 4.43,
    plate: 'bw_crowd_stage',
    layout: 'full',
    regime: 'pureBW',
    zoomFrom: 1.0,
    zoomTo: 1.1,
    panYFrom: 6,
    panYTo: -6,
    slotGroup: 12,
  },
  {
    id: 's14-trip-kneel',
    start: 4.43,
    end: 5.03,
    plate: 'trip_runway_kneel',
    layout: 'triptych3',
    regime: 'pureBW',
    zoomFrom: 1.0,
    zoomTo: 1.1,
    stutterFps: 15,
    slotGroup: 13,
  },
  {
    id: 's15-trip-whip',
    start: 5.03,
    end: 5.6,
    plate: 'trip_whip_blur',
    layout: 'triptych3',
    regime: 'pureBW',
    zoomFrom: 1.04,
    zoomTo: 1.16,
    panXFrom: -24,
    panXTo: 24,
    whipBlur: 0.72,
    stutterFps: 12,
    slotGroup: 14,
  },
  {
    id: 's16-bw-front',
    start: 5.6,
    end: 6.0,
    plate: 'vocal_bw_front',
    layout: 'full',
    regime: 'pureBW',
    zoomFrom: 1.0,
    zoomTo: 1.08,
    exposureBoost: 0.08,
    slotGroup: 15,
  },
  {
    id: 's17-bw-dark-bridge',
    start: 6.0,
    end: 6.3,
    plate: 'vocal_side_runway',
    layout: 'full',
    regime: 'pureBW',
    zoomFrom: 1.05,
    zoomTo: 1.18,
    whipBlur: 0.45,
    slotGroup: 16,
  },

  // ACT III — Film-Leader Flash → Steel-Blue Pre-Drop & Main 128 BPM Drop (6.30s – 10.63s)
  {
    id: 's18-spin',
    start: 6.3,
    end: 6.83,
    plate: 'vocal_spin',
    layout: 'full',
    regime: 'steelBlue',
    zoomFrom: 1.0,
    zoomTo: 1.1,
    panXFrom: 10,
    panXTo: -10,
    exposureBoost: 0.12,
    slotGroup: 17,
  },
  {
    id: 's19-squat',
    start: 6.83,
    end: 7.27,
    plate: 'vocal_squat',
    layout: 'full',
    regime: 'steelBlue',
    zoomFrom: 1.02,
    zoomTo: 1.09,
    slotGroup: 18,
  },
  {
    id: 's20-barricade',
    start: 7.27,
    end: 7.9,
    plate: 'vocal_barricade',
    layout: 'full',
    regime: 'steelBlue',
    zoomFrom: 1.0,
    zoomTo: 1.09,
    panXFrom: -8,
    panXTo: 10,
    slotGroup: 19,
  },
  {
    id: 's21-drop-wide',
    start: 7.9,
    end: 8.17,
    plate: 'crowd_drop_wide',
    layout: 'full',
    regime: 'steelBlue',
    zoomFrom: 1.06,
    zoomTo: 1.15,
    exposureBoost: 0.14,
    slotGroup: 20,
  },
  {
    id: 's22-rear-truss',
    start: 8.17,
    end: 8.87,
    plate: 'vocal_rear_truss',
    layout: 'full',
    regime: 'steelBlue',
    zoomFrom: 1.0,
    zoomTo: 1.08,
    slotGroup: 21,
  },
  {
    id: 's23-trip-smoke',
    start: 8.87,
    end: 9.37,
    plate: 'trip_smoke_overhead',
    layout: 'triptych3',
    regime: 'steelBlue',
    zoomFrom: 1.0,
    zoomTo: 1.09,
    stutterFps: 15,
    slotGroup: 22,
  },
  {
    id: 's24-rig-whip',
    start: 9.37,
    end: 9.53,
    plate: 'rig_whip_up',
    layout: 'full',
    regime: 'steelBlue',
    zoomFrom: 1.04,
    zoomTo: 1.18,
    panYFrom: 18,
    panYTo: -18,
    whipBlur: 0.65,
    slotGroup: 23,
  },
  {
    id: 's25-dj-back-drop',
    start: 9.53,
    end: 9.77,
    plate: 'dj_back',
    layout: 'full',
    regime: 'steelBlue',
    zoomFrom: 1.02,
    zoomTo: 1.1,
    slotGroup: 24,
  },
  {
    id: 's26-crowd-glow',
    start: 9.77,
    end: 10.07,
    plate: 'crowd_glow',
    layout: 'full',
    regime: 'steelBlue',
    zoomFrom: 1.0,
    zoomTo: 1.08,
    slotGroup: 25,
  },
  {
    id: 's27-rear-light',
    start: 10.07,
    end: 10.3,
    plate: 'vocal_rear_light',
    layout: 'full',
    regime: 'steelBlue',
    zoomFrom: 1.02,
    zoomTo: 1.12,
    exposureBoost: 0.1,
    slotGroup: 26,
  },
  {
    id: 's28-dj-knobs',
    start: 10.3,
    end: 10.63,
    plate: 'dj_knobs',
    layout: 'full',
    regime: 'steelBlue',
    zoomFrom: 1.0,
    zoomTo: 1.08,
    slotGroup: 27,
  },

  // ACT IV — Event Date/Time Triptych & Readability Holds (10.63s – 16.63s)
  {
    id: 's29-trip-kneel-2',
    start: 10.63,
    end: 10.83,
    plate: 'trip_runway_kneel',
    layout: 'triptych3',
    regime: 'steelBlue',
    zoomFrom: 1.02,
    zoomTo: 1.1,
    slotGroup: 28,
  },
  {
    id: 's30-trip-whip-2',
    start: 10.83,
    end: 11.17,
    plate: 'trip_whip_blur',
    layout: 'triptych3',
    regime: 'steelBlue',
    zoomFrom: 1.04,
    zoomTo: 1.15,
    whipBlur: 0.65,
    stutterFps: 12,
    slotGroup: 29,
  },
  {
    id: 's31-trip-runway-back',
    start: 11.17,
    end: 11.57,
    plate: 'trip_runway_back',
    layout: 'triptych3',
    regime: 'steelBlue',
    zoomFrom: 1.0,
    zoomTo: 1.07,
    slotGroup: 30,
  },
  {
    id: 's32-runway-follow',
    start: 11.57,
    end: 12.43,
    plate: 'vocal_runway_walk',
    layout: 'full',
    regime: 'steelBlue',
    zoomFrom: 1.0,
    zoomTo: 1.09,
    exposureBoost: 0.1,
    slotGroup: 31,
  },
  {
    id: 's33-dj-led',
    start: 12.43,
    end: 12.8,
    plate: 'dj_led_wall',
    layout: 'full',
    regime: 'steelBlue',
    zoomFrom: 1.0,
    zoomTo: 1.07,
    slotGroup: 32,
  },
  {
    id: 's34-vocal-over-shoulder',
    start: 12.8,
    end: 13.27,
    plate: 'vocal_barricade',
    layout: 'full',
    regime: 'steelBlue',
    zoomFrom: 1.03,
    zoomTo: 1.1,
    slotGroup: 33,
  },
  {
    id: 's35-crowd-phones',
    start: 13.27,
    end: 13.87,
    plate: 'crowd_phones',
    layout: 'full',
    regime: 'steelBlue',
    zoomFrom: 1.0,
    zoomTo: 1.07,
    slotGroup: 34,
  },
  {
    id: 's36-res-runway-hold',
    start: 13.87,
    end: 15.6,
    plate: 'vocal_runway_walk',
    layout: 'full',
    regime: 'steelBlue',
    zoomFrom: 1.0,
    zoomTo: 1.11,
    panYFrom: 6,
    panYTo: -6,
    exposureBoost: 0.12,
    slotGroup: 35,
  },
  {
    id: 's37-res-dj-hold',
    start: 15.6,
    end: 16.63,
    plate: 'dj_side_clean',
    layout: 'full',
    regime: 'steelBlue',
    zoomFrom: 1.0,
    zoomTo: 1.07,
    slotGroup: 36,
  },

  // ACT V — Incognito Partner Triptych & Strobe Climax (16.63s – 20.27s)
  {
    id: 's38-trip-crowd-wave',
    start: 16.63,
    end: 17.13,
    plate: 'trip_crowd_wave',
    layout: 'triptych3',
    regime: 'steelBlue',
    zoomFrom: 1.0,
    zoomTo: 1.08,
    stutterFps: 15,
    slotGroup: 37,
  },
  {
    id: 's39-trip-stage-sil',
    start: 17.13,
    end: 17.6,
    plate: 'trip_stage_sil',
    layout: 'triptych3',
    regime: 'steelBlue',
    zoomFrom: 1.0,
    zoomTo: 1.07,
    slotGroup: 38,
  },
  {
    id: 's40-vocal-vibe',
    start: 17.6,
    end: 18.4,
    plate: 'vocal_vibe_dark',
    layout: 'full',
    regime: 'steelBlue',
    zoomFrom: 1.0,
    zoomTo: 1.09,
    slotGroup: 39,
  },
  {
    id: 's41-trip-sil-2',
    start: 18.4,
    end: 18.53,
    plate: 'trip_stage_sil',
    layout: 'triptych3',
    regime: 'steelBlue',
    zoomFrom: 1.02,
    zoomTo: 1.08,
    slotGroup: 40,
  },
  {
    id: 's42-trip-strobe-crowd',
    start: 18.53,
    end: 19.47,
    plate: 'trip_strobe_crowd',
    layout: 'triptych3',
    regime: 'steelBlue',
    zoomFrom: 1.0,
    zoomTo: 1.1,
    stutterFps: 15,
    slotGroup: 41,
  },
  {
    id: 's43-stage-duo-wide',
    start: 19.47,
    end: 20.27,
    plate: 'stage_duo_wide',
    layout: 'full',
    regime: 'steelBlue',
    zoomFrom: 1.0,
    zoomTo: 1.1,
    exposureBoost: 0.14,
    slotGroup: 42,
  },

  // ACT VI — Triumphant V-Pose Finale & BookMyShow End Card (20.27s – 22.333s)
  {
    id: 's44-arm-raise',
    start: 20.27,
    end: 20.97,
    plate: 'finale_arm_raise',
    layout: 'full',
    regime: 'steelBlue',
    zoomFrom: 1.0,
    zoomTo: 1.08,
    panXFrom: -8,
    panXTo: 4,
    slotGroup: 43,
  },
  {
    id: 's45-v-pose-finale',
    start: 20.97,
    end: 22.333,
    plate: 'finale_v_pose',
    layout: 'full',
    regime: 'steelBlue',
    zoomFrom: 1.0,
    zoomTo: 1.07,
    panYFrom: 4,
    panYTo: -4,
    slotGroup: 44,
  },
];

/**
 * Exact frame-verified strobe hits & 16mm "30" film-leader double-flash bridge.
 */
export const RESISTANCE_FLASHES: ResistanceFlashEvent[] = [
  // Act I intro strobe accents
  { time: 1.73, duration: 0.055, kind: 'strobe', intensity: 0.85 },
  { time: 1.9, duration: 0.055, kind: 'strobe', intensity: 0.9 },
  { time: 2.17, duration: 0.055, kind: 'strobe', intensity: 0.92 },
  // Act II → Act III 16mm "30" film-leader double flash bridge (n=184 & n=188)
  { time: 6.133, duration: 0.05, kind: 'filmLeader30', intensity: 1.0 },
  { time: 6.267, duration: 0.05, kind: 'filmLeader30', intensity: 1.0 },
  // Act V syncopated crowd triptych strobe bursts
  { time: 18.53, duration: 0.05, kind: 'strobe', intensity: 0.72 },
  { time: 18.83, duration: 0.05, kind: 'strobe', intensity: 0.72 },
  { time: 19.03, duration: 0.05, kind: 'strobe', intensity: 0.72 },
  { time: 19.37, duration: 0.06, kind: 'strobe', intensity: 0.78 },
];

export const RESISTANCE_ACTS: ActDefinition[] = [
  {
    id: 'res-act-1',
    number: '01',
    title: 'RESISTANCE Strobe Teaser',
    start: 0.0,
    end: 3.17,
    summary:
      'Opens in heavy Electric-Ice Steel-Blue duotone (B−R up to +87) as condensed white RESISTANCE snaps in hard at frame 5 (0.17s) across 9 rapid concert/DJ/crowd strobe cuts (0.17s–0.35s each) punctuated by 1-frame overexposure flashes at 1.73s, 1.90s, and 2.17s.',
    cameraSpec: 'Rapid whip-zoom opener → 0.20s DJ/phone/runway montage → 0.57s blinding overhead beam hold',
    easingSpec: 'Hard 1-frame snap-in typography (0.17s) & snap-off (2.77s) — zero soft opacity fades',
    shapeSpec: 'Full 9:16 vertical frame + persistent top-right ILLUZION double-exposure ghost watermark',
    audioSpec: 'Punchy synth swell & bass pulses building to -7.3 dB riser impact at 2.60s–2.80s',
    swatches: [
      { name: 'Ice Blue Highlight', hex: '#C2DCFF' },
      { name: 'Periwinkle Mid', hex: '#5C78A8' },
      { name: 'Midnight Navy', hex: '#0C1220' },
    ],
  },
  {
    id: 'res-act-2',
    number: '02',
    title: 'Pure B&W Triptych Build & ZEPHYRTONE',
    start: 3.17,
    end: 6.3,
    summary:
      'Strips saturation sharply to muted slate (3.17s) and then 100% mathematical grayscale B&W (4.07s–6.27s, R=G=B) while cutting into claustrophobic 3-panel stacked horizontal filmstrip triptychs; FEATURING ZEPHYRTONE snaps in 1 frame ahead of the 4.43s cut and bridges out through a double 16mm "30" film-leader flash (6.13s & 6.27s).',
    cameraSpec: '3-panel stacked crowd & kneeling runway strips → 12fps motion-blurred whip pans → double 30 leader flash',
    easingSpec: 'Pre-lap 1-frame title snap at 4.40s + 15fps/12fps analog stutter cadence in triptych bands',
    shapeSpec: '3 equal 426px horizontal bands separated by 3px black film-gate dividers + sideways rotated "30" punch-hole flash',
    audioSpec: 'Momentary -20 dB drop-out (3.2s) launching crowd roar & rising pre-drop tension',
    swatches: [
      { name: 'Silver Highlight', hex: '#E8E8E8' },
      { name: 'Mid Neutral Gray', hex: '#6A6A6A' },
      { name: 'Crushed Black', hex: '#080808' },
    ],
  },
  {
    id: 'res-act-3',
    number: '03',
    title: '128 BPM Main Drop & Beat-Locked Cuts',
    start: 6.3,
    end: 10.63,
    summary:
      'Blasts back into Midnight Steel-Blue duotone on frame 189 (6.30s) through runway spin and barricade hype shots right into the 7.88s 128 BPM main drop, alternating full-frame hero angles, an overhead smoke 3-panel triptych (8.87s), and quarter-note beat-locked cuts before ZEPHYRTONE snaps off at 9.73s.',
    cameraSpec: 'Runway spin → barricade hype → drop wide crowd → rear truss hero → 3-panel smoke → vertical rig whip',
    easingSpec: 'Exact 128 BPM (468.75ms/beat) editorial cut rhythm with 1-frame snap-off at 9.73s',
    shapeSpec: 'Wide-tracked FEATURING micro-header over calligraphic heavy italic ZEPHYRTONE serif display',
    audioSpec: 'Vocal hype shout into 7.88s 128 BPM 4-on-the-floor kick & bright electro-house lead (-9 dB)',
    swatches: [
      { name: 'Cyan-Ice Bloom', hex: '#CBE0FF' },
      { name: 'Cool Steel Slate', hex: '#5A6E8C' },
      { name: 'Deep Charcoal Blue', hex: '#111722' },
    ],
  },
  {
    id: 'res-act-4',
    number: '04',
    title: 'Split Date/Time & Table Reservation Holds',
    start: 10.63,
    end: 16.63,
    summary:
      'Opens with a 3-panel triptych burst as split-column Saturday 06/07 | 8PM ONWARDS snaps onto the left and right margins (framing the performer in the center gap), then deliberately slows into 1.0s–1.7s uncluttered runway & DJ tracking holds so viewers can cleanly read the 3-line Table Reservation & Hyderabad venue block.',
    cameraSpec: 'Multi-cut 3-panel burst (10.63–11.57s) → calm 1.73s backlit runway follow + 1.03s Pioneer DJ side hold',
    easingSpec: 'Hard 1-frame snap cuts: Date/Time (11.17s–13.13s) and Reservation block (14.17s–16.27s)',
    shapeSpec: 'Asymmetric left/right split margins around center silhouette + centered 3-line geometric sans stack',
    audioSpec: 'Steady 128 BPM chorus drive supporting high-readability editorial pacing',
    swatches: [
      { name: 'Pure Type White', hex: '#FFFFFF' },
      { name: 'Backlit Blue Haze', hex: '#A4C3F0' },
      { name: 'Stage Shadow', hex: '#182233' },
    ],
  },
  {
    id: 'res-act-5',
    number: '05',
    title: 'Incognito Partner Triptych & Strobe Climax',
    start: 16.63,
    end: 20.27,
    summary:
      'Pre-laps the geometric ∞ incognito partner lockup 1 frame ahead of the cheering crowd 3-panel triptych (16.60s), cuts through dark stage performance chops synced to audio drop-outs (17.8s & 18.8s), and explodes in a beat-strobed 3-panel crowd climax (18.53s, 18.83s, 19.03s, 19.37s).',
    cameraSpec: '3-panel crowd wave → dark silhouette → front-on vibe hold → 4-hit strobed 3-panel crowd → wide stage duo',
    easingSpec: 'Syncopated 1-frame strobe lifts locked to audio drop-outs & re-entry slams',
    shapeSpec: 'Continuous global 16mm dashed white splice lines, curved film hairs & dust bridging all 3 panels',
    audioSpec: 'Dramatic -18 dB rhythmic silence chops at 17.80s & 18.80s slamming back into -8.8 dB peaks',
    swatches: [
      { name: 'Strobe Flash White', hex: '#EDF4FF' },
      { name: 'Midnight Crowd Blue', hex: '#3D5170' },
      { name: 'Deep Club Black', hex: '#0A0E16' },
    ],
  },
  {
    id: 'res-act-6',
    number: '06',
    title: 'Triumphant V-Pose & BookMyShow Red Payoff',
    start: 20.27,
    end: 22.333,
    summary:
      'Orbits up as the vocalist raises one arm and throws both arms wide in a triumphant V-pose smiling straight into camera at 21.00s—the exact frame — GET TICKETS ONLY ON — and the crisp white bookmyshow pill snap in, unleashing the sole burst of vibrant red (#DF1827) in the entire video before a smooth fade to black.',
    cameraSpec: 'Low-angle arm-raise orbit → centered V-pose hero hold → 0.48s smooth luminance fade to #000000',
    easingSpec: 'Instant 1-frame CTA reveal at 21.00s (n=630) + linear background fade-out (21.85s–22.33s)',
    shapeSpec: 'Flanked hairline kicker over rounded white capsule containing red tilted perforated ticket stub',
    audioSpec: 'Final kick impact at 21.20s dissolving into clean atmospheric reverb tail to silence',
    swatches: [
      { name: 'Ticket Red Pop', hex: '#DF1827' },
      { name: 'Capsule White', hex: '#FFFFFF' },
      { name: 'Final Steel Fade', hex: '#28364C' },
    ],
  },
];

export function getActiveResistanceAct(time: number): ActDefinition {
  const t = ((time % RESISTANCE_DURATION) + RESISTANCE_DURATION) % RESISTANCE_DURATION;
  return (
    RESISTANCE_ACTS.find((a) => t >= a.start && t < a.end) ??
    RESISTANCE_ACTS[RESISTANCE_ACTS.length - 1]
  );
}

export function getActiveResistanceShot(time: number): ResistanceShot {
  const t = ((time % RESISTANCE_DURATION) + RESISTANCE_DURATION) % RESISTANCE_DURATION;
  return (
    RESISTANCE_SHOTS.find((s) => t >= s.start && t < s.end) ??
    RESISTANCE_SHOTS[RESISTANCE_SHOTS.length - 1]
  );
}

// ── Project 19: Boesman Land Cruiser 79 × Resistance Edition ────────────────
export const BOESMAN_RESISTANCE_COPY: ResistanceCustomCopy = {
  watermarkTitle: 'AOR',
  watermarkSub: 'ABSOLUTE OFFROAD',
  openerTitle: 'BOESMAN',
  featuringLabel: '',
  artistTitle: 'COMING SOON',
  dateLine1: '',
  dateLine2: '',
  timeLine1: '',
  timeLine2: '',
  infoLine1: '',
  infoLine2: '',
  infoLine3: '',
  partnerName: '',
  ctaKicker: 'PROFESSIONALLY BUILT AT',
  ctaBrandLeft: '',
  ctaBrandMid: 'AOR',
  ctaBrandRight: '',
  ctaAccentHex: '#DF1827',
  gradeTintHex: '#FFFFFF',
};

export interface BoesmanShotPlateSpec {
  file: string;
  focalY: number; // 0..1 vertical center focus (critical for 3-panel triptych horizontal bands!)
}

export interface BoesmanResistanceShot {
  id: string;
  start: number;
  end: number;
  file: string;
  focalY: number;
  layout: ResistanceLayoutMode;
  slotGroup: number;
  zoomFrom: number;
  zoomTo: number;
  panXFrom?: number;
  panXTo?: number;
  panYFrom?: number;
  panYTo?: number;
  whipBlur?: number;
  stutterFps?: number;
}

/**
 * Dedicated Boesman LC79 Stomp-Rock Timeline (28.00s · 78 BPM half-time / 156 BPM double-time):
 * - 0.00s – 0.77s: Reverse-cymbal swoosh build into massive Bar 1 stomp
 * - 0.77s – 3.85s: Fast punchy 8-cut intro on the 156 BPM eighth-note grid with bold "BOESMAN" title
 * - 3.85s – 6.15s: Bar 2 downbeat impact slam into italic "COMING SOON" teaser + 3-panel triptychs
 * - 6.92s – 25.39s: Breathable 1.54s half-bar stomp-locked full-color showcases & triptychs (NO TEXT)
 * - 25.39s – 28.00s: Final guitar/cymbal hit into dedicated Official Absolute Offroad Logo Outro
 */
export const BOESMAN_RESISTANCE_SHOTS: BoesmanResistanceShot[] = [
  // ACT I — Reverse-Cymbal Swoosh + Fast Punchy Intro (0.00s – 3.85s) · "BOESMAN"
  {
    id: 'b01-swell-hero',
    start: 0.0,
    end: 0.77,
    file: 'boesman_05_095736.jpg',
    focalY: 0.56,
    layout: 'full',
    slotGroup: 0,
    zoomFrom: 1.01,
    zoomTo: 1.13,
  },
  {
    id: 'b02-front-34',
    start: 0.77,
    end: 1.21,
    file: 'boesman_14_100104.jpg',
    focalY: 0.56,
    layout: 'full',
    slotGroup: 1,
    zoomFrom: 1.12,
    zoomTo: 1.04,
  },
  {
    id: 'b03-bullbar-hella',
    start: 1.21,
    end: 1.54,
    file: 'boesman_12_100030.jpg',
    focalY: 0.54,
    layout: 'full',
    slotGroup: 2,
    zoomFrom: 1.05,
    zoomTo: 1.15,
  },
  {
    id: 'b04-shackle',
    start: 1.54,
    end: 1.92,
    file: 'boesman_03_095719.jpg',
    focalY: 0.56,
    layout: 'full',
    slotGroup: 3,
    zoomFrom: 1.12,
    zoomTo: 1.04,
  },
  {
    id: 'b05-front-axle',
    start: 1.92,
    end: 2.31,
    file: 'boesman_13_100048.jpg',
    focalY: 0.58,
    layout: 'full',
    slotGroup: 4,
    zoomFrom: 1.04,
    zoomTo: 1.14,
  },
  {
    id: 'b06-headlight',
    start: 2.31,
    end: 2.69,
    file: 'boesman_33_100624.jpg',
    focalY: 0.52,
    layout: 'full',
    slotGroup: 5,
    zoomFrom: 1.06,
    zoomTo: 1.16,
  },
  {
    id: 'b07-spots-wing',
    start: 2.69,
    end: 3.08,
    file: 'boesman_34_100631.jpg',
    focalY: 0.54,
    layout: 'full',
    slotGroup: 6,
    zoomFrom: 1.12,
    zoomTo: 1.04,
  },
  {
    id: 'b08-fender-pop',
    start: 3.08,
    end: 3.46,
    file: 'boesman_32_100612.jpg',
    focalY: 0.5,
    layout: 'full',
    slotGroup: 7,
    zoomFrom: 1.04,
    zoomTo: 1.12,
  },
  {
    id: 'b09-stance-hold',
    start: 3.46,
    end: 3.85,
    file: 'boesman_15_100115.jpg',
    focalY: 0.56,
    layout: 'full',
    slotGroup: 8,
    zoomFrom: 1.02,
    zoomTo: 1.09,
  },

  // ACT II — Bar 2 Downbeat "COMING SOON" Slam & Triptych Stance (3.85s – 6.92s)
  {
    id: 'b10-trip-profile',
    start: 3.85,
    end: 5.39,
    file: 'boesman_16_100208.jpg',
    focalY: 0.58,
    layout: 'triptych3',
    slotGroup: 9,
    zoomFrom: 1.02,
    zoomTo: 1.08,
  },
  {
    id: 'b11-trip-tyre',
    start: 5.39,
    end: 6.92,
    file: 'boesman_20_100313.jpg',
    focalY: 0.54,
    layout: 'triptych3',
    slotGroup: 10,
    zoomFrom: 1.03,
    zoomTo: 1.1,
  },

  // ACT III — Bars 3–4 Stomp-Locked Hero Showcase (6.92s – 13.08s) · NO TEXT
  {
    id: 'b12-low-front-34',
    start: 6.92,
    end: 8.46,
    file: 'boesman_02_095706.jpg',
    focalY: 0.56,
    layout: 'full',
    slotGroup: 11,
    zoomFrom: 1.02,
    zoomTo: 1.09,
  },
  {
    id: 'b13-trip-snorkel',
    start: 8.46,
    end: 10.0,
    file: 'boesman_10_095951.jpg',
    focalY: 0.46,
    layout: 'triptych3',
    slotGroup: 12,
    zoomFrom: 1.03,
    zoomTo: 1.1,
  },
  {
    id: 'b14-street-tower',
    start: 10.0,
    end: 11.54,
    file: 'boesman_01_095657.jpg',
    focalY: 0.54,
    layout: 'full',
    slotGroup: 13,
    zoomFrom: 1.03,
    zoomTo: 1.09,
  },
  {
    id: 'b15-drop-front-hero',
    start: 11.54,
    end: 13.08,
    file: 'boesman_05_095736.jpg',
    focalY: 0.56,
    layout: 'full',
    slotGroup: 14,
    zoomFrom: 1.01,
    zoomTo: 1.1,
  },

  // ACT IV — Bars 5–6 Armour, Underbody & Storage Craftsmanship (13.08s – 19.23s) · NO TEXT
  {
    id: 'b16-rear-sky-hero',
    start: 13.08,
    end: 14.62,
    file: 'boesman_23_100359.jpg',
    focalY: 0.56,
    layout: 'full',
    slotGroup: 15,
    zoomFrom: 1.02,
    zoomTo: 1.09,
  },
  {
    id: 'b17-trip-bedrack',
    start: 14.62,
    end: 16.16,
    file: 'boesman_28_100512.jpg',
    focalY: 0.46,
    layout: 'triptych3',
    slotGroup: 16,
    zoomFrom: 1.02,
    zoomTo: 1.09,
  },
  {
    id: 'b18-bullbar-close',
    start: 16.16,
    end: 17.7,
    file: 'boesman_12_100030.jpg',
    focalY: 0.54,
    layout: 'full',
    slotGroup: 17,
    zoomFrom: 1.02,
    zoomTo: 1.08,
  },
  {
    id: 'b19-trip-browndavis',
    start: 17.7,
    end: 19.23,
    file: 'boesman_35_100651.jpg',
    focalY: 0.53,
    layout: 'triptych3',
    slotGroup: 18,
    zoomFrom: 1.03,
    zoomTo: 1.1,
  },

  // ACT V — Bars 7–8 Rear Load Bay, AOR Branding & Climax Stance (19.23s – 23.85s) · NO TEXT
  {
    id: 'b20-onca-storage',
    start: 19.23,
    end: 20.77,
    file: 'boesman_22_100347.jpg',
    focalY: 0.48,
    layout: 'full',
    slotGroup: 19,
    zoomFrom: 1.02,
    zoomTo: 1.08,
  },
  {
    id: 'b21-trip-rear-34',
    start: 20.77,
    end: 22.31,
    file: 'boesman_08_095826.jpg',
    focalY: 0.55,
    layout: 'triptych3',
    slotGroup: 20,
    zoomFrom: 1.02,
    zoomTo: 1.08,
  },
  {
    id: 'b22-aor-bracket',
    start: 22.31,
    end: 23.85,
    file: 'boesman_21_100332.jpg',
    focalY: 0.48,
    layout: 'full',
    slotGroup: 21,
    zoomFrom: 1.02,
    zoomTo: 1.09,
  },

  // ACT VI — Final Bar 8.5 Hero Slam into Official Absolute Offroad Logo Outro (23.85s – 28.00s)
  {
    id: 'b23-finale-hero',
    start: 23.85,
    end: 28.0,
    file: 'boesman_25_100415.jpg',
    focalY: 0.56,
    layout: 'full',
    slotGroup: 22,
    zoomFrom: 1.02,
    zoomTo: 1.11,
  },
];

export const BOESMAN_RESISTANCE_FLASHES: ResistanceFlashEvent[] = [
  // Exact Bar 1 downbeat stomp (BOESMAN title impact)
  { time: 0.77, duration: 0.08, kind: 'strobe', intensity: 0.62 },
  // Half-bar stomp & clap during fast intro
  { time: 2.31, duration: 0.07, kind: 'strobe', intensity: 0.55 },
  // Exact Bar 2 downbeat stomp (COMING SOON slam-in!)
  { time: 3.85, duration: 0.08, kind: 'strobe', intensity: 0.6 },
  // Exact Bar 3 downbeat groove lock-in
  { time: 6.92, duration: 0.08, kind: 'strobe', intensity: 0.52 },
  // Bar 5.5 peak guitar/stomp slam
  { time: 14.62, duration: 0.08, kind: 'strobe', intensity: 0.48 },
  // Bar 7 climax stomp
  { time: 19.23, duration: 0.08, kind: 'strobe', intensity: 0.52 },
  // Final guitar/cymbal crash right into the Official Absolute Offroad Logo Outro
  { time: 25.39, duration: 0.09, kind: 'strobe', intensity: 0.42 },
];

export function getActiveBoesmanResistanceShot(time: number): BoesmanResistanceShot {
  const t =
    ((time % BOESMAN_RESISTANCE_DURATION) + BOESMAN_RESISTANCE_DURATION) %
    BOESMAN_RESISTANCE_DURATION;
  return (
    BOESMAN_RESISTANCE_SHOTS.find((s) => t >= s.start && t < s.end) ??
    BOESMAN_RESISTANCE_SHOTS[BOESMAN_RESISTANCE_SHOTS.length - 1]
  );
}

export const BOESMAN_RESISTANCE_ACTS: ActDefinition[] = [
  {
    id: 'br-act-1',
    number: '01',
    title: 'Swoosh & Fast BOESMAN Intro',
    start: 0.0,
    end: 3.85,
    summary:
      'Opens on the track’s 0.77s reverse-cymbal swell into a massive Bar 1 stomp impact where BOESMAN snaps in, driving 8 rapid full-color detail cuts synced to the 156 BPM double-time stomp-rock grid.',
    cameraSpec: '0.77s swell push-in → 8 rapid 0.38s stomp-locked cuts across bullbar, shackles & LEDs',
    easingSpec: 'Hard 1-frame snap-in BOESMAN title right on the 0.77s downbeat stomp (off at 3.80s)',
    shapeSpec: 'Full 9:16 vertical frame + crisp official white AOR Absolute Offroad top-right logo',
    audioSpec: '78/156 BPM Stomp Rock reverse-cymbal swell → Bar 1 guitar riff & half-bar clap slam',
    swatches: [
      { name: 'Raptor Charcoal', hex: '#2B2F34' },
      { name: 'Recovery Red', hex: '#DF1827' },
      { name: 'Pure Logo White', hex: '#FFFFFF' },
    ],
  },
  {
    id: 'br-act-2',
    number: '02',
    title: 'COMING SOON Slam & Triptych Stance',
    start: 3.85,
    end: 6.92,
    summary:
      'Lands right on the Bar 2 stomp (3.85s) with a kinetic italic Playfair Display "COMING SOON" slam featuring crimson echo trails, metallic glint sweep, and smooth drift fade-out over two 1.54s full-color 3-panel triptychs.',
    cameraSpec: '2 breathable half-bar (1.54s) 3-panel triptychs: side profile (#16) & 35" RAZR MT (#20)',
    easingSpec: 'Ease-out quint scale slam (1.28×→1.00×) at 3.85s, smooth drift fade-out by 6.15s',
    shapeSpec: '3 equal 426px full-color horizontal bands with crisp 3px matte dividers',
    audioSpec: 'Bar 2 heavy stomp downbeat (3.85s) → half-bar clap cut (5.39s)',
    swatches: [
      { name: 'Natural Sky Blue', hex: '#7FA9D6' },
      { name: 'Mud-Terrain Rubber', hex: '#1E2022' },
      { name: 'Matte Divider Black', hex: '#000000' },
    ],
  },
  {
    id: 'br-act-3',
    number: '03',
    title: 'Stomp-Rock Main Hero Showcase',
    start: 6.92,
    end: 13.08,
    summary:
      'Pure full-color visuals with zero middle text—4 deliberate 1.54s half-bar hero cuts locked directly to Bars 3 & 4 kicks and claps: low front 3/4 (#02), Safari snorkel triptych (#10), towering street stance (#01), and dead-centre front hero (#05).',
    cameraSpec: '4 unhurried 1.54s full-color hero holds with smooth 1.02×→1.10× push-ins',
    easingSpec: 'Exact 2-stomp (1.538s) rock cadence — every cut lands on a real kick or clap transient',
    shapeSpec: 'Full 9:16 vertical framing alternating with focal-locked 3-panel snorkel triptych',
    audioSpec: 'Bars 3–4 full-throttle stomp-rock guitar riff & heavy snare claps',
    swatches: [
      { name: 'Metallic Charcoal', hex: '#383E46' },
      { name: 'Chrome Badge Silver', hex: '#D8DEE6' },
      { name: 'Asphalt Shadow', hex: '#16181C' },
    ],
  },
  {
    id: 'br-act-4',
    number: '04',
    title: 'Armour, Underbody & Storage Detail',
    start: 13.08,
    end: 19.23,
    summary:
      'Unhurried 1.54s craftsmanship showcases across Bars 5 & 6 in rich natural color: low rear sky hero (#23), 3-panel dual storage rack (#28), Onca bullbar & Hella spots (#12), and 3-panel Brown Davis skid plate (#35).',
    cameraSpec: '4 clean half-bar (1.54s) detail showcases with smooth linear camera push-in',
    easingSpec: 'Locked to exact 13.08s, 14.62s, 16.16s, and 17.70s stomp transients',
    shapeSpec: 'Full-frame macro plates alternating cleanly with 3-panel horizontal triptychs',
    audioSpec: 'Bars 5–6 peak guitar drive with punchy 14.62s & 17.70s stomp accents',
    swatches: [
      { name: 'Skid Plate Alloy', hex: '#A5ABB2' },
      { name: 'Onca Matte Black', hex: '#141619' },
      { name: 'Brass Lock Gold', hex: '#C6A352' },
    ],
  },
  {
    id: 'br-act-5',
    number: '05',
    title: 'Rear Load Bay & AOR Build Climax',
    start: 19.23,
    end: 23.85,
    summary:
      'Driving Bars 7–8 finale showcase across the lockable Onca storage box (#22), 3-panel rear 3/4 load bay (#08), and close-up AOR Absolute Offroad branded rack bracket (#21).',
    cameraSpec: '3 bold 1.54s alternating full-frame & 3-panel climax cuts',
    easingSpec: 'Locked to exact 19.23s, 20.77s, and 22.31s climax stomps',
    shapeSpec: 'Continuous top-right white AOR logo watermark & subtle optional 16mm film texture',
    audioSpec: 'Bars 7–8 high-energy rock climax building into the final turnaround',
    swatches: [
      { name: 'Shackle Crimson', hex: '#DF1827' },
      { name: 'Gunmetal Body', hex: '#3A3F45' },
      { name: 'Deep Tyre Black', hex: '#0D0E10' },
    ],
  },
  {
    id: 'br-act-6',
    number: '06',
    title: 'Final Hit & Official AOR Logo Outro',
    start: 23.85,
    end: 28.0,
    summary:
      'Holds on the wide rear spare-carrier stance (#25) from the 23.85s stomp, then flashes cleanly on the track’s final guitar/cymbal crash (25.39s) into the obsidian studio endcard featuring the official white AOR · ABSOLUTE OFFROAD logo through the natural cymbal ring-out.',
    cameraSpec: 'Wide stance push-in (23.85s–25.39s) → crisp flash → official AOR logo settle (0.93×→1.00×)',
    easingSpec: 'Exact 25.39s button-hit transition into smooth ease-out cubic logo reveal & 28.00s fade',
    shapeSpec: 'Full-width official AOR logo lockup + crimson hairline accent over pure #050507',
    audioSpec: 'Final 25.39s guitar/cymbal crash decaying naturally to silence at 28.00s',
    swatches: [
      { name: 'Pure Logo White', hex: '#FFFFFF' },
      { name: 'AOR Accent Red', hex: '#DF1827' },
      { name: 'Studio Obsidian', hex: '#050507' },
    ],
  },
];

export function getActiveBoesmanResistanceAct(time: number): ActDefinition {
  const t =
    ((time % BOESMAN_RESISTANCE_DURATION) + BOESMAN_RESISTANCE_DURATION) %
    BOESMAN_RESISTANCE_DURATION;
  return (
    BOESMAN_RESISTANCE_ACTS.find((a) => t >= a.start && t < a.end) ??
    BOESMAN_RESISTANCE_ACTS[BOESMAN_RESISTANCE_ACTS.length - 1]
  );
}
