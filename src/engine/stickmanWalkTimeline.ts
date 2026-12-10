import { ActDefinition } from './timeline';

// 1:1 Forensic Reverse-Engineered 12.00-second (720 frames @ 60fps) 9:16 Hand-Drawn Walk Loop
// Source specs: 576×1024, 30fps, 360 frames, animated on strict 3s (10.00 fps = 0.100s per pose)
// 5-pose classic Disney walk cycle (0.50s / 120 BPM per stride) + 2.00s (20-step) scrolling pebble/dash ground loop
export const STICKMAN_WALK_DURATION = 12.0;
export const STICKMAN_WALK_TOTAL_FRAMES = 720;
export const STICKMAN_WALK_REFERENCE_URL =
  '/assets/aistudio/1acfdf371915af5ec4f179ffe81e6b75_720w_470ccd36.mp4';

export type StickmanColorTheme = 'classic-noir' | 'sketch-paper' | 'cyan-blueprint' | 'amber-crt';

export interface StickmanWalkLayerFlags {
  handDrawnStickman: boolean;
  cartoonShoesAndFists: boolean;
  groundLine: boolean;
  scrollingPebbles: boolean;
  stepped10fpsTiming: boolean;
  subtleInkBoil: boolean;
}

export const DEFAULT_STICKMAN_WALK_LAYERS: StickmanWalkLayerFlags = {
  handDrawnStickman: true,
  cartoonShoesAndFists: true,
  groundLine: true,
  scrollingPebbles: true,
  stepped10fpsTiming: true,
  subtleInkBoil: false,
};

export interface StickmanWalkCustomCopy {
  colorTheme: StickmanColorTheme;
  strokeScale: number;
  walkScale: number;
  cadenceFps: number;
}

export const DEFAULT_STICKMAN_WALK_COPY: StickmanWalkCustomCopy = {
  colorTheme: 'classic-noir',
  strokeScale: 1.0,
  walkScale: 1.0,
  cadenceFps: 10,
};

export const STICKMAN_WALK_ACTS: ActDefinition[] = [
  {
    id: 'swl-act-1',
    number: '01',
    title: 'Stride 1 · Contact, Down & Rising Pass',
    start: 0.0,
    end: 3.0,
    summary:
      '0.00–3.00s · Strict 10.00fps (held on 3s @ 30fps) 5-frame hand-drawn walk cycle at 120 BPM (0.50s per stride): wide jaunty Contact with boxy fists & heel-strike oval shoe → lowest-head Down recoil with 90° rear kickback → Rising Pass → towering Peak Pass → hovering Reach. First pebble enters the right edge at 0.0s, followed by the 20px road dash at 1.1s.',
    cameraSpec: 'Locked dead-center 9:16 stage (ground rule y = 55.08%, x ∈ [23.4%, 76.4%])',
    easingSpec: 'Strict stepped 10fps hold (0.100s per keyframe) — authentic frame-by-frame flipbook cadence',
    shapeSpec: 'Pure #FFFFFF hand-inked hollow head circle, curved spine, boxy mitten fists & D-shaped cartoon shoes on #000000 void',
    audioSpec: 'Optional minimalist rhythmic chalk-footstep pulse synced to 120 BPM contact frames (original music ignored)',
    swatches: [
      { name: 'Pitch Black', hex: '#000000' },
      { name: 'Chalk Ink', hex: '#FFFFFF' },
      { name: 'Soft AA Edge', hex: '#D4D4D8' },
      { name: 'Void Ground', hex: '#09090B' },
    ],
  },
  {
    id: 'swl-act-2',
    number: '02',
    title: 'Stride 2 · Seamless 2.00s Ground Parallax Loop',
    start: 3.0,
    end: 6.0,
    summary:
      '3.00–6.00s · Every 2.00 seconds (20 stepped frames = 4 full strides), the alternating 6px pebble dot and 20px rounded horizontal road dash march cleanly right-to-left at exactly 19.2px per 0.10s step, hard-clipped at both endpoints of the floating 53%-wide white horizon line.',
    cameraSpec: 'Fixed orthographic 2D frame with strict horizontal scissor clip along the ground track',
    easingSpec: 'Constant stepped ground velocity (-19.2px / 0.10s) locked to planted shoe friction',
    shapeSpec: 'Alternating ground pebble bump (6×3px) & elongated capsule dash (20×4px) riding flush along the white horizon line',
    audioSpec: 'Steady 120 BPM heel-plant cadence with subtle passing-step lift',
    swatches: [
      { name: 'Pitch Black', hex: '#000000' },
      { name: 'Chalk Ink', hex: '#FFFFFF' },
      { name: 'Ground Rule', hex: '#F4F4F5' },
      { name: 'Mid Gray', hex: '#A1A1AA' },
    ],
  },
  {
    id: 'swl-act-3',
    number: '03',
    title: 'Stride 3 · Head-Bob & Limb Arc Study',
    start: 6.0,
    end: 9.0,
    summary:
      '6.00–9.00s · Showcases the 15px vertical head-bob arc (dipping lowest on Pose 1 Down recoil, towering highest on Pose 3 Passing peak) paired with opposing pendulum arm swings and crisp hollow D-shoe squash & lift.',
    cameraSpec: 'Static center lock emphasizing pure silhouette readability and negative space',
    easingSpec: '14% vertical head excursion across 5 hand-inked keys with authentic cartoon recoil',
    shapeSpec: 'Sketchy slightly overlapped head circle + counter-swinging boxy fists + expressive back-kick shin',
    audioSpec: 'Clean un-distracted footstep pulse for motion-study verification',
    swatches: [
      { name: 'Pitch Black', hex: '#000000' },
      { name: 'Chalk Ink', hex: '#FFFFFF' },
      { name: 'Paper Alt', hex: '#F5F2EB' },
      { name: 'Blueprint Alt', hex: '#38BDF8' },
    ],
  },
  {
    id: 'swl-act-4',
    number: '04',
    title: 'Stride 4 · 12.00s Seamless Loop Return',
    start: 9.0,
    end: STICKMAN_WALK_DURATION,
    summary:
      '9.00–12.00s · Completes the 24th stride and 6th full pebble/dash ground cycle, landing frame-exact back onto Pose 0 at 12.00s for an invisible infinite loop.',
    cameraSpec: 'Zero-drift 1:1 cycle closure matching frame 001 to the sub-pixel',
    easingSpec: 'Exact integer multiple of both the 0.50s walk stride and 2.00s ground scroll cycle',
    shapeSpec: 'Infinite-resolution vector reconstruction of all 5 classic hand-drawn animation cels',
    audioSpec: 'Seamless loop wrap with zero click or cadence drift',
    swatches: [
      { name: 'Pitch Black', hex: '#000000' },
      { name: 'Chalk Ink', hex: '#FFFFFF' },
      { name: 'Soft AA Edge', hex: '#E4E4E7' },
      { name: 'Amber CRT Alt', hex: '#FBBF24' },
    ],
  },
];

export function getActiveStickmanWalkAct(timeSec: number): ActDefinition {
  const t =
    ((timeSec % STICKMAN_WALK_DURATION) + STICKMAN_WALK_DURATION) %
    STICKMAN_WALK_DURATION;
  for (let i = STICKMAN_WALK_ACTS.length - 1; i >= 0; i--) {
    if (t >= STICKMAN_WALK_ACTS[i].start) {
      return STICKMAN_WALK_ACTS[i];
    }
  }
  return STICKMAN_WALK_ACTS[0];
}
