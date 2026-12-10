import { ActDefinition } from './timeline';

// Study 43 · 3D Flipping HELLO Prism Stack (6.00s seamless loop = 2 × 3.00s cycles @ 60fps)
// Forensically reverse-engineered from 720×1280 30fps reference:
//   • 3 stacked horizontal 3D square-section prisms (1.03:1 overall stack ratio, 72% width × 39.5% height)
//   • Alternating pure polarity: Top = Black/White, Middle = White/Black, Bottom = Black/White
//   • Crisp 1px wireframe edge borders defining the black prisms against pure #000000 void
//   • Exact 3.00s cycle: slow cruise (delta ~1.6) → steep S-curve speed-ramp burst peaking at 1.23s (delta ~19.4) → smooth settle
//   • Cascading rotational phase stagger across Bottom → Middle → Top bars
export const HELLO_FLIP_DURATION = 6.0;
export const HELLO_FLIP_TOTAL_FRAMES = 360;
export const HELLO_FLIP_CYCLE_SEC = 3.0;
export const HELLO_FLIP_REFERENCE_URL =
  '/assets/aistudio/98830a7b78fb4ce3948c25e624db0935_720w_6b74b9ab.mp4';

export interface HelloFlipLayerFlags {
  wireframeEdges: boolean;
  alternatingPolarity: boolean;
  phaseCascade: boolean;
  speedRampBurst: boolean;
}

export const DEFAULT_HELLO_FLIP_LAYERS: HelloFlipLayerFlags = {
  wireframeEdges: true,
  alternatingPolarity: true,
  phaseCascade: true,
  speedRampBurst: true,
};

export interface HelloFlipCustomCopy {
  topWord: string;
  middleWord: string;
  bottomWord: string;
  perspectiveFov: number; // 28–55 deg (default 36)
}

export const DEFAULT_HELLO_FLIP_COPY: HelloFlipCustomCopy = {
  topWord: 'HELLO',
  middleWord: 'HELLO',
  bottomWord: 'HELLO',
  perspectiveFov: 36,
};

export const HELLO_FLIP_ACTS: ActDefinition[] = [
  {
    id: 'hf-act-1',
    number: '01',
    title: 'Slow Cruise · Staggered Bevel Reveal',
    start: 0.0,
    end: 0.55,
    summary:
      '0.00–0.55s · All three stacked square-section 3D prisms roll slowly forward with a staggered wave offset, exposing the razor-thin 1px edge borders and alternating Black / White / Black polarity.',
    cameraSpec: 'Centered 36° 3D perspective camera framing the 3-prism stack at 72% width × 39.5% height',
    easingSpec: 'Low-velocity constant drift (~14°/s) before the exponential whip surge',
    shapeSpec: '3 stacked Three.js BoxGeometry prisms (W 3.40 × H 1.00 × D 0.96) with crisp EdgesGeometry wireframes',
    audioSpec: 'Silent / reference audio sync',
    swatches: [
      { name: 'Void Black', hex: '#000000' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Edge Hairline', hex: '#4A4A4A' },
    ],
  },
  {
    id: 'hf-act-2',
    number: '02',
    title: 'Speed-Ramp Whip Cascade (Peak @ 1.23s)',
    start: 0.55,
    end: 1.95,
    summary:
      '0.55–1.95s · Steep S-curve speed ramp accelerates all three prisms into a rapid kinetic flip burst peaking at 1.23s—creating the signature stacked mechanical flip-sign ripple.',
    cameraSpec: 'Locked dead-center optical axis highlighting perspective foreshortening across top & bottom faces',
    easingSpec: 'Bell-shaped velocity surge (12× speed peak at u=0.41) seamlessly integrated to exact 360° per 3.00s cycle',
    shapeSpec: '4-face mapped 1024×320 anisotropic CanvasTextures with zero lighting muddiness',
    audioSpec: 'Silent / reference audio sync',
    swatches: [
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Void Black', hex: '#000000' },
      { name: 'Seam Charcoal', hex: '#262626' },
    ],
  },
  {
    id: 'hf-act-3',
    number: '03',
    title: 'Deceleration Settle & Seamless Cycle 2',
    start: 1.95,
    end: HELLO_FLIP_DURATION,
    summary:
      '1.95–6.00s · Smooth cubic deceleration returns the stack to slow meditative drift at 3.00s before launching seamlessly into Cycle 2 with zero jump seam.',
    cameraSpec: 'Exact 360° modular wrap matching Frame 000 identically',
    easingSpec: 'C2-continuous integrated velocity curve with exact periodic boundary conditions',
    shapeSpec: 'Editable per-bar typography (Top / Middle / Bottom) & live FOV depth control',
    audioSpec: 'Silent / reference audio sync',
    swatches: [
      { name: 'Void Black', hex: '#000000' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Edge Hairline', hex: '#4A4A4A' },
    ],
  },
];

export function getActiveHelloFlipAct(timeSec: number): ActDefinition {
  const t = ((timeSec % HELLO_FLIP_DURATION) + HELLO_FLIP_DURATION) % HELLO_FLIP_DURATION;
  for (let i = HELLO_FLIP_ACTS.length - 1; i >= 0; i--) {
    if (t >= HELLO_FLIP_ACTS[i].start) return HELLO_FLIP_ACTS[i];
  }
  return HELLO_FLIP_ACTS[0];
}
