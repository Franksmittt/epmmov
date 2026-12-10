import { ActDefinition } from './timeline';

// Study 45 · 3D Intersecting Tilted COMING SOON Ribbons (4.50s seamless loop @ 60fps = 270 frames)
// Forensically reverse-engineered from 720×720 33.333fps reference:
//   • Exact 4.500s seamless loop (150 frames @ 33.333fps) at 100% constant linear angular velocity
//   • 2 co-centered open-ended 3D cylinders tilted ±31° Z-roll & +15° X-pitch forming a bold 3D X-orb
//   • Ring A (\ slope, moving down-right): Solid Pure White front + Hollow Stroked Outline back
//   • Ring B (/ slope, moving up-right):   Solid Pure White front + Solid Dimmed Grey (#6C6C6C) back
//   • Exact 3× text repeats around 360° rotating 120° (2π/3) per 4.50s for a 100% seamless loop
export const COMING_RIBBONS_DURATION = 4.5;
export const COMING_RIBBONS_TOTAL_FRAMES = 270;
export const COMING_RIBBONS_REFERENCE_URL =
  '/assets/aistudio/c6b1bb931b12bb2c0050fe12a90dd78c_426d0848.mp4';

export interface ComingRibbonsLayerFlags {
  hollowOutlineBackRing: boolean;
  solidGreyBackRing: boolean;
  true3dDepthOcclusion: boolean;
  footerHandle: boolean;
}

export const DEFAULT_COMING_RIBBONS_LAYERS: ComingRibbonsLayerFlags = {
  hollowOutlineBackRing: true,
  solidGreyBackRing: true,
  true3dDepthOcclusion: true,
  footerHandle: true,
};

export interface ComingRibbonsCustomCopy {
  ribbonAText: string;
  ribbonBText: string;
  footerHandle: string;
  tiltAngleDeg: number; // 18–45 deg (default 31)
}

export const DEFAULT_COMING_RIBBONS_COPY: ComingRibbonsCustomCopy = {
  ribbonAText: 'COMING SOON',
  ribbonBText: 'COMING SOON',
  footerHandle: '3D KINETIC RIBBONS',
  tiltAngleDeg: 31,
};

export const COMING_RIBBONS_ACTS: ActDefinition[] = [
  {
    id: 'cr-act-1',
    number: '01',
    title: 'Dual Tilted 3D Ribbon Orbit (0° → 40°)',
    start: 0.0,
    end: 1.5,
    summary:
      '0.00–1.50s · Two co-centered open 3D text cylinders tilted at ±31° roll and +15° pitch rotate at constant linear velocity—combining solid white front arcs with contrasting hollow-outline and muted-grey back arcs.',
    cameraSpec: 'Centered 36° WebGL perspective framing the intersecting orb at 80% width × 58% height (cy=41.5%)',
    easingSpec: '100% constant linear angular velocity (26.67°/s = 120° per 4.50s)',
    shapeSpec: '4-pass Three.js open CylinderGeometry (BackSide outline + BackSide grey → FrontSide depth-occluded white)',
    audioSpec: 'Silent / reference audio sync',
    swatches: [
      { name: 'Void Black', hex: '#000000' },
      { name: 'Front White', hex: '#FFFFFF' },
      { name: 'Back Grey', hex: '#6C6C6C' },
      { name: 'Outline Stroke', hex: '#8A8A8A' },
    ],
  },
  {
    id: 'cr-act-2',
    number: '02',
    title: 'Mid-Cycle X-Crossing Sweep (40° → 80°)',
    start: 1.5,
    end: 3.0,
    summary:
      '1.50–3.00s · Continuous opposing diagonals cross cleanly in 3D space with true alpha-tested Z-buffer occlusion at the front X-junction and crisp legibility over both back ribbons.',
    cameraSpec: 'Static centered optical axis maximizing cylindrical perspective foreshortening along left & right limbs',
    easingSpec: 'Constant angular velocity (zero frame-delta jitter)',
    shapeSpec: '2048×256 anisotropic CanvasTextures with crisp vector-stroked hollow outline pass',
    audioSpec: 'Silent / reference audio sync',
    swatches: [
      { name: 'Front White', hex: '#FFFFFF' },
      { name: 'Back Grey', hex: '#6C6C6C' },
      { name: 'Outline Stroke', hex: '#8A8A8A' },
    ],
  },
  {
    id: 'cr-act-3',
    number: '03',
    title: 'Seamless 120° Period Wrap (80° → 120°)',
    start: 3.0,
    end: COMING_RIBBONS_DURATION,
    summary:
      '3.00–4.50s · Completes one exact 1/3 revolution matching the 3× circumferential phrase repeats so Frame 270 wraps seamlessly back to Frame 000.',
    cameraSpec: 'Customizable phrase text for both ribbons + live tilt-angle slider',
    easingSpec: 'Exact modular 2π/3 phase wrap',
    shapeSpec: 'Zero-seam cylindrical UV wrapping with configurable tracked footer handle',
    audioSpec: 'Silent / reference audio sync',
    swatches: [
      { name: 'Void Black', hex: '#000000' },
      { name: 'Front White', hex: '#FFFFFF' },
      { name: 'Back Grey', hex: '#6C6C6C' },
    ],
  },
];

export function getActiveComingRibbonsAct(timeSec: number): ActDefinition {
  const t =
    ((timeSec % COMING_RIBBONS_DURATION) + COMING_RIBBONS_DURATION) %
    COMING_RIBBONS_DURATION;
  for (let i = COMING_RIBBONS_ACTS.length - 1; i >= 0; i--) {
    if (t >= COMING_RIBBONS_ACTS[i].start) return COMING_RIBBONS_ACTS[i];
  }
  return COMING_RIBBONS_ACTS[0];
}
