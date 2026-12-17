import * as THREE from 'three';
import { LizzardTextureBundle } from './lizzardTextures';

/** 1 Three.js unit = 10 mm -> write every CAD dimension directly in real millimeters. */
export const BAND_MM = 0.1;

export type SiliconeBandColorId =
  | 'obsidian-black'
  | 'charcoal-slate'
  | 'chalk-white'
  | 'desert-sand'
  | 'forest-olive'
  | 'mint'
  | 'sky-blue'
  | 'ocean-blue'
  | 'deep-navy'
  | 'soft-lilac'
  | 'deep-plum'
  | 'hot-magenta'
  | 'blush-pink';

export interface SiliconeBandColorSpec {
  id: SiliconeBandColorId;
  label: string;
  hex: string;
  swatchHex: string;
  /** Subtle warm/cool silicone velvet sheen tint */
  sheenHex: string;
  roughness: number;
  /** Matching uploaded reference photo when available */
  refPhoto: string;
}

/**
 * Pixel-calibrated directly from all 5 official Lizzard Silicone Band 3-pack photographs:
 * - Pack 1 (`image_820de04a.png`): Charcoal, Sky Blue, Forest Olive
 * - Pack 2 (`image_edea31c9.png`): Deep Plum, Hot Magenta, Blush Pink
 * - Pack 3 (`image_25b45d88.png`): Ocean Blue, Navy Blue, Black
 * - Pack 4 (`image_be708b55.png`): Black, Desert Sand, Forest Olive
 * - Pack 5 (`image_6f24a91c.png`): Soft Lilac, Mint, Ice White
 */
export const SILICONE_BAND_COLORS: SiliconeBandColorSpec[] = [
  {
    id: 'obsidian-black',
    label: 'Black',
    hex: '#1e1e21',
    swatchHex: '#1e1e21',
    sheenHex: '#3f3e46',
    roughness: 0.56,
    refPhoto: '/assets/aistudio/image_be708b55.png',
  },
  {
    id: 'charcoal-slate',
    label: 'Charcoal',
    hex: '#4c4c52',
    swatchHex: '#515157',
    sheenHex: '#76767f',
    roughness: 0.57,
    refPhoto: '/assets/aistudio/image_820de04a.png',
  },
  {
    id: 'chalk-white',
    label: 'Ice White',
    hex: '#cfd2da',
    swatchHex: '#d2d5dc',
    sheenHex: '#ebedf2',
    roughness: 0.54,
    refPhoto: '/assets/aistudio/image_6f24a91c.png',
  },
  {
    id: 'desert-sand',
    label: 'Desert Sand',
    hex: '#948676',
    swatchHex: '#978979',
    sheenHex: '#bcb0a1',
    roughness: 0.56,
    refPhoto: '/assets/aistudio/image_be708b55.png',
  },
  {
    id: 'forest-olive',
    label: 'Forest Olive',
    hex: '#434e35',
    swatchHex: '#49533c',
    sheenHex: '#6a7858',
    roughness: 0.57,
    refPhoto: '/assets/aistudio/image_820de04a.png',
  },
  {
    id: 'mint',
    label: 'Mint',
    hex: '#89bcb4',
    swatchHex: '#90c0b8',
    sheenHex: '#b7dcd6',
    roughness: 0.54,
    refPhoto: '/assets/aistudio/image_6f24a91c.png',
  },
  {
    id: 'sky-blue',
    label: 'Sky Blue',
    hex: '#72bfe6',
    swatchHex: '#84c8ea',
    sheenHex: '#acddf6',
    roughness: 0.54,
    refPhoto: '/assets/aistudio/image_820de04a.png',
  },
  {
    id: 'ocean-blue',
    label: 'Ocean Blue',
    hex: '#1c64ae',
    swatchHex: '#2369b0',
    sheenHex: '#4d90d4',
    roughness: 0.53,
    refPhoto: '/assets/aistudio/image_25b45d88.png',
  },
  {
    id: 'deep-navy',
    label: 'Navy Blue',
    hex: '#212e54',
    swatchHex: '#243258',
    sheenHex: '#465889',
    roughness: 0.55,
    refPhoto: '/assets/aistudio/image_25b45d88.png',
  },
  {
    id: 'soft-lilac',
    label: 'Soft Lilac',
    hex: '#a49bc6',
    swatchHex: '#a89fc9',
    sheenHex: '#cfc8e7',
    roughness: 0.55,
    refPhoto: '/assets/aistudio/image_6f24a91c.png',
  },
  {
    id: 'deep-plum',
    label: 'Deep Plum',
    hex: '#522950',
    swatchHex: '#562f54',
    sheenHex: '#824e7f',
    roughness: 0.56,
    refPhoto: '/assets/aistudio/image_edea31c9.png',
  },
  {
    id: 'hot-magenta',
    label: 'Hot Magenta',
    hex: '#a90668',
    swatchHex: '#ab0c6b',
    sheenHex: '#dc45a0',
    roughness: 0.52,
    refPhoto: '/assets/aistudio/image_edea31c9.png',
  },
  {
    id: 'blush-pink',
    label: 'Blush Pink',
    hex: '#d3bbc1',
    swatchHex: '#d6bec4',
    sheenHex: '#eedde1',
    roughness: 0.54,
    refPhoto: '/assets/aistudio/image_edea31c9.png',
  },
];

export interface SiliconeBandDimensions {
  /** Inner radius seated inside lid groove (default 32.15 mm) */
  innerRadiusMm: number;
  /** Outer radius seated proud of lid wall for palm grip (default 34.35 mm) */
  outerRadiusMm: number;
  /** Total band height (default 10.6 mm) */
  heightMm: number;
}

export const DEFAULT_SILICONE_BAND_DIMS: SiliconeBandDimensions = {
  innerRadiusMm: 32.15,
  outerRadiusMm: 34.35,
  heightMm: 10.6,
};

export interface LizzardSiliconeBandRig {
  root: THREE.Group;
  bandMeshGroup: THREE.Group;
  /** Live color switch across all Lizzard silicone band colorways */
  applyColor: (spec: SiliconeBandColorSpec) => void;
  /**
   * Physical silicone elasticity test (`0` = resting circular band; `1` = stretched outward & subtly pulled oval
   * with realistic Poisson cross-section thinning).
   */
  setStretchFactor: (t: number) => void;
  /**
   * Choreographed "Slip Band Off / Snap Band On" motion for mounted lids:
   * - `0.00`: snugly seated inside the lid's machined recessed groove (`r_in = 32.15 mm`)
   * - `0.00 .. 0.34`: stretches radially outward (`+2.4 mm`) to clear the lid collar lip
   * - `0.34 .. 0.86`: slides smoothly down off the lid (`-22 mm`), revealing the bare recessed groove!
   * - `0.86 .. 1.00`: relaxes elastically back to its unstretched resting diameter (`~97%`)
   */
  setSlipOffFactor: (t: number) => void;
  dispose: () => void;
}

const smootherstep = (e0: number, e1: number, v: number): number => {
  const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0)));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/**
 * Builds the solid inner wall + smoothly filleted upper & lower rounded silicone rim lips
 * (`LatheGeometry` with 160 radial segments, outward normals verified bottom-to-top).
 * Leaves the outer embossed wall (`y = -h/2 + 0.9 .. +h/2 - 0.9`) to the dedicated UV-mapped
 * `LIZZARD ≡` relief sleeve so the crisp lettering never distorts around the top/bottom rounds.
 */
function createSiliconeBandCoreGeometry(dims: SiliconeBandDimensions): THREE.BufferGeometry {
  const M = BAND_MM;
  const rIn = dims.innerRadiusMm * M;
  const rOut = dims.outerRadiusMm * M;
  const hh = dims.heightMm * 0.5 * M;
  const lipR = 0.85 * M; // soft rounded food-grade silicone edge fillet

  // Traverse CCW around the closed cross-section so EVERY LatheGeometry normal points OUTWARD:
  // outer-top chamfer -> top flat -> inner-top fillet -> inner vertical bore -> inner-bottom fillet -> bottom flat -> outer-bottom chamfer!
  const pts: THREE.Vector2[] = [
    // Upper outer corner round (from embossed face top up to top rim)
    new THREE.Vector2(rOut, hh - lipR),
    new THREE.Vector2(rOut - 0.08 * M, hh - lipR * 0.55),
    new THREE.Vector2(rOut - 0.30 * M, hh - lipR * 0.18),
    new THREE.Vector2(rOut - 0.65 * M, hh),
    // Top rim flat + inner top soft fillet
    new THREE.Vector2(rIn + 0.55 * M, hh),
    new THREE.Vector2(rIn + 0.22 * M, hh - 0.14 * M),
    new THREE.Vector2(rIn + 0.05 * M, hh - 0.42 * M),
    new THREE.Vector2(rIn, hh - 0.78 * M),
    // Smooth matte inner bore (contacts lid recessed groove!)
    new THREE.Vector2(rIn, -hh + 0.78 * M),
    // Inner bottom soft fillet + bottom rim flat
    new THREE.Vector2(rIn + 0.05 * M, -hh + 0.42 * M),
    new THREE.Vector2(rIn + 0.22 * M, -hh + 0.14 * M),
    new THREE.Vector2(rIn + 0.55 * M, -hh),
    new THREE.Vector2(rOut - 0.65 * M, -hh),
    // Lower outer corner round back to embossed face bottom
    new THREE.Vector2(rOut - 0.30 * M, -hh + lipR * 0.18),
    new THREE.Vector2(rOut - 0.08 * M, -hh + lipR * 0.55),
    new THREE.Vector2(rOut, -hh + lipR),
  ];

  return new THREE.LatheGeometry(pts, 160);
}

/**
 * Builds the high-resolution embossed outer `LIZZARD ≡` cylindrical band wall with subtle
 * 3D physical raised border rails along the top & bottom edges (`v ∈ [0.06..0.13]` and `[0.87..0.94]`)
 * so even in pure silhouette / grazing side light the framing rails catch crisp real 3D highlights!
 */
function createEmbossedOuterSleeveGeometry(dims: SiliconeBandDimensions): THREE.BufferGeometry {
  const M = BAND_MM;
  const rOut = dims.outerRadiusMm * M;
  const sleeveH = (dims.heightMm - 1.7) * M; // spans cleanly between the upper & lower rounded silicone lips
  const radialSegs = 220;
  const heightSegs = 28;

  const geo = new THREE.CylinderGeometry(rOut, rOut, sleeveH, radialSegs, heightSegs, true);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const v = uv.getY(i); // 0 bottom .. 1 top

    // Subtle 0.22 mm real physical 3D relief on the continuous top & bottom horizontal border rails
    const topRail =
      smootherstep(0.84, 0.88, v) * smootherstep(0.98, 0.93, v);
    const botRail =
      smootherstep(0.02, 0.07, v) * smootherstep(0.16, 0.12, v);
    const railLift = (topRail + botRail) * 0.22 * M;

    if (railLift > 0) {
      const r = Math.hypot(x, z) || 1;
      const scale = (r + railLift) / r;
      pos.setXYZ(i, x * scale, y, z * scale);
    }
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Constructs a standalone, reusable, solid 3D **Lizzard Silicone Band** (`LIZZARD ≡` repeating embossed
 * food-grade matte silicone ring) ready for both standalone inspection and mounting directly into
 * the recessed groove of Lizzard Spout Lids & future Mix & Match 3D commercials.
 */
export function createLizzardSiliconeBandRig(
  lizzardTextures: LizzardTextureBundle,
  initialColor: SiliconeBandColorSpec = SILICONE_BAND_COLORS[0],
  dims: SiliconeBandDimensions = DEFAULT_SILICONE_BAND_DIMS
): LizzardSiliconeBandRig {
  const M = BAND_MM;
  const disposables: Array<{ dispose: () => void }> = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  // Velvety matte food-grade elastomer silicone material for inner bore & rounded rim lips
  const siliconeCoreMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialColor.hex),
      roughness: initialColor.roughness,
      metalness: 0.0,
      sheen: 0.32,
      sheenRoughness: 0.68,
      sheenColor: new THREE.Color(initialColor.sheenHex),
      clearcoat: 0.04,
      clearcoatRoughness: 0.72,
      envMapIntensity: 0.88,
    })
  );

  // Embossed `LIZZARD ≡` silicone outer sleeve material (high-definition raised lettering + 3 horizontal grip bars!)
  const siliconeEmbossedMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialColor.hex),
      roughness: initialColor.roughness + 0.02,
      metalness: 0.0,
      normalMap: lizzardTextures.collarNormal,
      normalScale: new THREE.Vector2(1.72, 1.72),
      roughnessMap: lizzardTextures.collarRoughness,
      bumpMap: lizzardTextures.collarBump,
      bumpScale: 0.22 * M,
      sheen: 0.34,
      sheenRoughness: 0.64,
      sheenColor: new THREE.Color(initialColor.sheenHex),
      clearcoat: 0.05,
      clearcoatRoughness: 0.68,
      envMapIntensity: 0.92,
    })
  );

  const root = new THREE.Group();
  root.name = 'LizzardSiliconeBandRoot';

  const bandMeshGroup = new THREE.Group();
  bandMeshGroup.name = 'LizzardSiliconeBandRing';
  root.add(bandMeshGroup);

  const coreMesh = new THREE.Mesh(
    trackGeo(createSiliconeBandCoreGeometry(dims)),
    siliconeCoreMat
  );
  coreMesh.castShadow = true;
  coreMesh.receiveShadow = true;
  bandMeshGroup.add(coreMesh);

  const sleeveMesh = new THREE.Mesh(
    trackGeo(createEmbossedOuterSleeveGeometry(dims)),
    siliconeEmbossedMat
  );
  sleeveMesh.castShadow = true;
  sleeveMesh.receiveShadow = true;
  // Center `LIZZARD` cleanly toward the front camera view
  sleeveMesh.rotation.y = -Math.PI * 2 * 0.16;
  bandMeshGroup.add(sleeveMesh);

  const applyColor = (spec: SiliconeBandColorSpec) => {
    siliconeCoreMat.color.set(spec.hex);
    siliconeCoreMat.roughness = spec.roughness;
    siliconeCoreMat.sheenColor.set(spec.sheenHex);

    siliconeEmbossedMat.color.set(spec.hex);
    siliconeEmbossedMat.roughness = spec.roughness + 0.02;
    siliconeEmbossedMat.sheenColor.set(spec.sheenHex);
  };

  const setStretchFactor = (t: number) => {
    const s = Math.max(0, Math.min(1, t));
    // Realistic elastic pull along X (+22% wide, -9% Z oval pull, -7% Poisson height thinning!)
    const sx = 1 + 0.22 * s;
    const sz = 1 - 0.08 * s;
    const sy = 1 - 0.07 * s;
    bandMeshGroup.scale.set(sx, sy, sz);
    bandMeshGroup.position.set(0, 0, 0);
  };

  const setSlipOffFactor = (t: number) => {
    const u = Math.max(0, Math.min(1, t));
    // Phase 1 (0 .. 0.34): stretch radially outward (+7.5%) to clear the Spout Lid collar lip
    // Phase 2 (0.34 .. 0.84): glide smoothly downward off the lid base (-23 mm) while stretched
    // Phase 3 (0.84 .. 1.00): snap/relax elastically to its smaller unstretched resting diameter (96.5%)
    const stretchOut = smootherstep(0.0, 0.34, u);
    const relaxOff = smootherstep(0.80, 1.0, u);
    const radialScale = 1.0 + 0.078 * stretchOut - 0.112 * relaxOff;
    const heightScale = 1.0 - 0.045 * stretchOut + 0.065 * relaxOff;
    const slideY = -23.0 * M * smootherstep(0.26, 0.92, u);

    bandMeshGroup.scale.set(radialScale, heightScale, radialScale);
    bandMeshGroup.position.set(0, slideY, 0);
  };

  return {
    root,
    bandMeshGroup,
    applyColor,
    setStretchFactor,
    setSlipOffFactor,
    dispose: () => {
      for (const d of disposables) {
        d.dispose();
      }
    },
  };
}
