import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { FlowLidTextureBundle } from './flowLidTextures';

/** 1 Three.js unit = 10 mm -> write every CAD dimension directly in real millimeters. */
export const CSTRAW_MM = 0.1;

export type CStrawLidColorId = 'matte-black' | 'olive-green' | 'desert-sand' | 'soft-lilac';

export interface CStrawLidColorSpec {
  id: CStrawLidColorId;
  label: string;
  hex: string;
  swatchHex: string;
  roughness: number;
}

export const CSTRAW_LID_COLORS: CStrawLidColorSpec[] = [
  {
    id: 'matte-black',
    label: 'Matte Black',
    hex: '#1c1d21',
    swatchHex: '#1c1d21',
    roughness: 0.48,
  },
  {
    id: 'olive-green',
    label: 'Olive Green',
    hex: '#485845',
    swatchHex: '#485845',
    roughness: 0.46,
  },
  {
    id: 'desert-sand',
    label: 'Desert Sand',
    hex: '#b09582',
    swatchHex: '#b09582',
    roughness: 0.44,
  },
  {
    id: 'soft-lilac',
    label: 'Soft Lilac',
    hex: '#d8bfe6',
    swatchHex: '#d8bfe6',
    roughness: 0.42,
  },
];

export interface CStrawLidRig {
  root: THREE.Group;
  hitTargets: {
    strawSpout: THREE.Object3D;
    handle: THREE.Object3D;
  };
  /** 0 = folded flush inside recessed deck trough; 1 = flipped open 98° upright ready to sip */
  setStrawOpenFactor: (t: number) => void;
  /** 0° = resting horizontally on pivot-barrel side (+Z, Sand side photo); 90° = upright vertical carry (+Y); 155° = arched over sipping-tip side (-Z, Black/Lilac top photos) */
  setHandleAngleDeg: (deg: number) => void;
  /** Toggle detachable color-matched long dipping straw below lid */
  setShowStraw: (visible: boolean) => void;
  /** 0 = assembled; 1 = separates underside silicone O-ring, straw nipple & dipping straw */
  setExplodeFactor: (t: number) => void;
  /** Live color switch across all 4 photo-matched polypropylene colorways */
  applyColor: (spec: CStrawLidColorSpec) => void;
  dispose: () => void;
}

const smootherstep = (e0: number, e1: number, v: number): number => {
  const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0)));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/**
 * Assigns clean, distortion-free triplanar box-projected UVs based on vertex normals
 * so PBR normal & roughness micro-finish maps never stretch or drop out on sculpted/welded meshes.
 */
function ensureSmoothBoxUVs(geo: THREE.BufferGeometry, uvScale = 0.16): void {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  let norm = geo.attributes.normal as THREE.BufferAttribute | undefined;
  if (!norm) {
    geo.computeVertexNormals();
    norm = geo.attributes.normal as THREE.BufferAttribute;
  }
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ax = Math.abs(norm.getX(i));
    const ay = Math.abs(norm.getY(i));
    const az = Math.abs(norm.getZ(i));
    let u: number;
    let v: number;
    if (ay >= ax && ay >= az) {
      u = x * uvScale;
      v = z * uvScale;
    } else if (ax >= ay && ax >= az) {
      u = z * uvScale;
      v = y * uvScale;
    } else {
      u = x * uvScale;
      v = y * uvScale;
    }
    uvs[i * 2] = u;
    uvs[i * 2 + 1] = v;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

/**
 * Welds coincident vertices safely for BOTH indexed and non-indexed geometries so
 * `computeVertexNormals()` produces silky-smooth continuous injection-molded shading
 * with distortion-free UVs and ZERO dropped indices or shattered triangles.
 */
function weldAndSmoothGeometry(src: THREE.BufferGeometry, tolerance = 1e-4): THREE.BufferGeometry {
  const expanded = src.index ? src.toNonIndexed() : src.clone();
  const clean = new THREE.BufferGeometry();
  clean.setAttribute('position', expanded.attributes.position.clone());
  expanded.dispose();
  const welded = mergeVertices(clean, tolerance);
  clean.dispose();
  welded.computeVertexNormals();
  ensureSmoothBoxUVs(welded, 0.16);
  return welded;
}

/**
 * Samples an exact arc-length parameterized rounded rectangle CCW in 2D `(u, v)`.
 * Gives uniform vertex spacing along flats AND curved corners so highlights stay glass-smooth.
 */
function sampleRoundedRectCCW(w: number, h: number, r: number, t: number): [number, number] {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const cr = Math.min(r, hw * 0.92, hh * 0.92);
  const sx = hw - cr;
  const sy = hh - cr;

  const topLen = 2 * sx;
  const sideLen = 2 * sy;
  const cornerLen = Math.PI * 0.5 * cr;
  const totalLen = 2 * topLen + 2 * sideLen + 4 * cornerLen;

  let d = (((t % 1) + 1) % 1) * totalLen;

  if (d <= sideLen) return [hw, -sy + d];
  d -= sideLen;
  if (d <= cornerLen) {
    const a = (d / cornerLen) * Math.PI * 0.5;
    return [sx + Math.cos(a) * cr, sy + Math.sin(a) * cr];
  }
  d -= cornerLen;
  if (d <= topLen) return [sx - d, hh];
  d -= topLen;
  if (d <= cornerLen) {
    const a = Math.PI * 0.5 + (d / cornerLen) * Math.PI * 0.5;
    return [-sx + Math.cos(a) * cr, sy + Math.sin(a) * cr];
  }
  d -= cornerLen;
  if (d <= sideLen) return [-hw, sy - d];
  d -= sideLen;
  if (d <= cornerLen) {
    const a = Math.PI + (d / cornerLen) * Math.PI * 0.5;
    return [-sx + Math.cos(a) * cr, -sy + Math.sin(a) * cr];
  }
  d -= cornerLen;
  if (d <= topLen) return [-sx + d, -hh];
  d -= topLen;
  const a = Math.PI * 1.5 + Math.min(1, d / Math.max(1e-6, cornerLen)) * Math.PI * 0.5;
  return [sx + Math.cos(a) * cr, -sy + Math.sin(a) * cr];
}

/**
 * Builds the precision-molded C-Straw Lid Top Deck & Recessed Central Straw Trough using a
 * **Hybrid Axis-Aligned Cartesian-to-Circle Grid (`216 × 216`)**:
 * - Inside `max(|u|, |v|) <= 0.62` (`±21 mm`), grid lines are 100% pure axis-aligned `(x, z)`
 *   so the straight recessed straw trough walls (`x = ±8.35 mm`, `z = -25.6 mm`) and the raised
 *   bridge bevel ridges (`x = ±13.0 mm`) align DIRECTLY with the mesh edges — ZERO polar sawtooth
 *   aliasing or stair-stepped rough edges!
 * - Across `0.62 .. 1.0`, the outer shell morphs monotonically onto an exact `864`-segment circle
 *   at `r = 34.000 mm, y = 23.300 mm` so it welds seamlessly into the lower cylindrical skirt!
 */
function createSculptedCStrawTopDeckGeometry(): THREE.BufferGeometry {
  const M = CSTRAW_MM;
  const rOuter = 34.0 * M;
  const yStart = 23.3 * M;
  const yBridge = 34.2 * M;
  const yCheek = 31.4 * M;
  const yTroughFloor = 22.0 * M;

  // Signed distance to the exact central recessed straw trough (negative inside, positive outside)
  const evalTroughSdfMm = (xMm: number, zMm: number): number => {
    const ax = Math.abs(xMm);
    // Semicircular pivot well centered at (0, +13.5 mm), radius 8.4 mm
    if (zMm > 13.5) {
      return Math.hypot(ax, zMm - 13.5) - 8.4;
    }
    // Smoothly filleted twin side pivot relief pockets at z = 10.5 .. 15.5 mm
    const notchBoost =
      0.85 * smootherstep(9.0, 11.4, zMm) * smootherstep(16.4, 14.5, zMm);
    const hw = 8.35 + notchBoost;
    const cornerR = 2.8;
    const qx = ax - (hw - cornerR);
    const qz = -(zMm - (-25.6 + cornerR));
    if (zMm < -25.6 + cornerR) {
      return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - cornerR;
    }
    return ax - hw;
  };

  const evalDeckHeight = (x: number, z: number): number => {
    const xMm = x / M;
    const zMm = z / M;
    const rMm = Math.hypot(xMm, zMm);
    const ax = Math.abs(xMm);

    // 1. Silky-smooth convex beveled dome shoulder (`r = 21.2 .. 34.0 mm`) with gentle C2 tangent transitions
    let yCrown: number;
    if (rMm <= 21.2) {
      yCrown = yBridge;
    } else if (rMm >= 34.0) {
      yCrown = yStart;
    } else {
      const t = (rMm - 21.2) / (34.0 - 21.2);
      // Smooth C2 blend: flat top tangent at t=0, clean chamfer drop, softly eased shoulder corner
      const drop = smootherstep(0, 1, Math.pow(t, 0.88));
      yCrown = yBridge - (yBridge - yStart) * drop;
    }

    // 2. Sculpted left & right crescent cheek terraces + softly molded bridge side bevels
    const ridgeX = 12.9 + 0.0044 * zMm * zMm;
    const bevelBlend = smootherstep(ridgeX - 1.2, ridgeX + 4.0, ax);
    const cheekDropT = Math.max(0, Math.min(1, (rMm - 24.4) / 9.6));
    const cheekCap = yCheek - (yCheek - yStart) * smootherstep(0, 1, Math.pow(cheekDropT, 0.92));
    const targetSurface = yCrown * (1 - bevelBlend) + Math.min(yCrown, cheekCap) * bevelBlend;

    // 3. Deep recessed central straw trough with soft injection-molded lip fillet (`3.6 mm` smooth blend)
    const sdf = evalTroughSdfMm(xMm, zMm);
    if (sdf < 2.4) {
      const troughBlend = smootherstep(2.4, -1.2, sdf);
      const localFloor =
        zMm > 5.0
          ? yTroughFloor - 1.3 * M * smootherstep(5.0, 13.0, zMm)
          : yTroughFloor;
      return targetSurface * (1 - troughBlend) + localFloor * troughBlend;
    }
    return targetSurface;
  };

  // Hybrid Cartesian-to-Circle mesh (`216 × 216`): 0.31 mm vertex resolution, zero straight-wall sawtooth!
  const N = 216;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iz = 0; iz <= N; iz++) {
    const v = (iz / N) * 2 - 1; // -1 .. +1 (along Z)
    for (let ix = 0; ix <= N; ix++) {
      const u = (ix / N) * 2 - 1; // -1 .. +1 (along X)
      const m = Math.max(Math.abs(u), Math.abs(v));
      const rSq = Math.hypot(u, v);

      let x: number;
      let z: number;
      if (m <= 0.48 || rSq < 1e-7) {
        // Pure axis-aligned Cartesian grid across the entire straw trough & raised bridge zone (`±16.3 mm`)!
        x = u * rOuter;
        z = v * rOuter;
      } else {
        // Strictly monotonic square-to-circle radial projection (`dR/dm > +0.20` everywhere -> 0 folded triangles!)
        const blend = (m - 0.48) / (1.0 - 0.48);
        const scale = (1 - blend) + blend * (m / rSq);
        x = u * scale * rOuter;
        z = v * scale * rOuter;
      }

      const y = evalDeckHeight(x, z);
      positions.push(x, y, z);
      uvs.push(x * 0.16 + 0.5, z * 0.16 + 0.5);
    }
  }

  const stride = N + 1;
  for (let iz = 0; iz < N; iz++) {
    for (let ix = 0; ix < N; ix++) {
      const a = iz * stride + ix; // (u, v)
      const b = a + 1;            // (u+du, v) -> +X
      const c = a + stride;       // (u, v+dv) -> +Z
      const d = c + 1;            // (u+du, v+dv)
      // Upward (+Y) outward winding: (c-a) x (b-a) = (+Z) x (+X) = +Y!
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the precision-molded Articulated Flip-Up Drinking Straw Mouthpiece measured from ALL 4 photos:
 * - Dense 44-station smooth loft (`~0.85 mm` spacing) with C2 stepped taper & multi-ring rounded sipping lip
 *   so there are ZERO Gouraud shading streaks or harsh creases!
 * - Smoothly filleted thumb-lift tab (`bevelSegments: 8`) & tapered rear stop nib (`bevelSegments: 6`)
 * - Recessed oval drinking bore & flush smooth inner lip rim
 */
function createFlipStrawMouthpieceGroup(
  bodyMat: THREE.Material,
  satinMat: THREE.Material,
  cavityDarkMat: THREE.Material,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T
): THREE.Group {
  const M = CSTRAW_MM;
  const group = new THREE.Group();
  group.name = 'FlipStrawMouthpiece';

  // 1. High-resolution cylindrical pivot drum centered at (0, 0, 0) along X axis (`width = 14.4 mm`, `r = 6.8 mm`)
  const drumGeo = trackGeo(new THREE.CylinderGeometry(6.8 * M, 6.8 * M, 14.4 * M, 64));
  drumGeo.rotateZ(Math.PI * 0.5);
  const drumMesh = new THREE.Mesh(drumGeo, satinMat);
  drumMesh.castShadow = true;
  drumMesh.receiveShadow = true;
  group.add(drumMesh);

  // Twin side trunnion pivot pins engaging the trough side pockets (`x = ±8.5 mm`)
  const pinGeo = trackGeo(new THREE.CylinderGeometry(2.1 * M, 2.1 * M, 17.6 * M, 32));
  pinGeo.rotateZ(Math.PI * 0.5);
  const pinMesh = new THREE.Mesh(pinGeo, bodyMat);
  group.add(pinMesh);

  // 2. Dense 44-Station Precision Lofted Two-Tier Mouthpiece Shaft (`z = 0 .. -38.0 mm`)
  interface RingSpec {
    z: number;
    yCenter: number;
    w: number;
    h: number;
    r: number;
  }

  const evalShaftStation = (zMm: number): RingSpec => {
    // Base drum blend (`z = 0 .. -7 mm`): smoothly transitions from cylindrical drum to rounded-rect shaft
    const drumOut = smootherstep(0.0, -7.5, zMm);
    // Crisp ergonomic stepped taper (`z = -20.5 .. -26.0 mm`) visible in all 4 macro photos
    const stepT = smootherstep(-20.5, -26.0, zMm);
    // Gentle linear draft angle along the flat sipping tip (`-26.0 .. -36.4 mm`)
    const tipDraft = smootherstep(-26.0, -36.4, zMm);

    let w = 14.4 - 0.3 * drumOut - 2.1 * stepT - 0.4 * tipDraft;
    let h = 13.0 - 0.5 * drumOut - 1.5 * stepT - 0.4 * tipDraft;
    let r = 5.2 - 2.3 * drumOut - 0.9 * stepT - 0.15 * tipDraft;
    const yCenter = 0.25 * drumOut - 0.2 * stepT;

    // Smooth 4-ring quarter-circle rounded chamfer at the flat sipping tip (`z = -36.4 .. -38.0 mm`)!
    if (zMm < -36.4) {
      const tipU = Math.min(1, (-36.4 - zMm) / 1.6); // 0 -> 1 over final 1.6 mm
      const inset = 1.15 * (1 - Math.sqrt(Math.max(0, 1 - tipU * tipU)));
      w -= inset * 2;
      h -= inset * 2;
      r = Math.max(1.2, r - inset * 0.35);
    }

    return { z: zMm * M, yCenter: yCenter * M, w: w * M, h: h * M, r: r * M };
  };

  // Sample dense Z stations: uniform 1.0 mm along body, 0.5 mm across step & tip fillet!
  const zStationsMm: number[] = [];
  for (let z = 0; z >= -20.0; z -= 1.25) zStationsMm.push(z);
  for (let z = -20.5; z >= -26.5; z -= 0.5) zStationsMm.push(z);
  for (let z = -27.5; z >= -36.0; z -= 1.0) zStationsMm.push(z);
  zStationsMm.push(-36.4, -36.8, -37.2, -37.55, -37.82, -37.96, -38.0);

  const rings = zStationsMm.map(evalShaftStation);
  const perimSegs = 72;
  const shaftPos: number[] = [];
  const shaftIdx: number[] = [];

  for (let ir = 0; ir < rings.length; ir++) {
    const ring = rings[ir];
    for (let is = 0; is <= perimSegs; is++) {
      const [rx, ry] = sampleRoundedRectCCW(ring.w, ring.h, ring.r, is / perimSegs);
      shaftPos.push(rx, ry + ring.yCenter, ring.z);
    }
  }

  const stride = perimSegs + 1;
  for (let ir = 0; ir < rings.length - 1; ir++) {
    for (let is = 0; is < perimSegs; is++) {
      const a = ir * stride + is;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      shaftIdx.push(a, c, b);
      shaftIdx.push(b, c, d);
    }
  }

  // Close flat sipping tip cleanly with an intermediate inner ring so flat-face normals stay crisp!
  const lastRing = rings[rings.length - 1];
  const innerRingStart = shaftPos.length / 3;
  for (let is = 0; is <= perimSegs; is++) {
    const [rx, ry] = sampleRoundedRectCCW(lastRing.w * 0.55, lastRing.h * 0.55, lastRing.r * 0.55, is / perimSegs);
    shaftPos.push(rx, ry + lastRing.yCenter, lastRing.z);
  }
  const lastRingStart = (rings.length - 1) * stride;
  for (let is = 0; is < perimSegs; is++) {
    const a = lastRingStart + is;
    const b = a + 1;
    const c = innerRingStart + is;
    const d = c + 1;
    shaftIdx.push(a, c, b);
    shaftIdx.push(b, c, d);
  }
  const tipCenterIdx = shaftPos.length / 3;
  shaftPos.push(0, lastRing.yCenter, lastRing.z);
  for (let is = 0; is < perimSegs; is++) {
    shaftIdx.push(innerRingStart + is, tipCenterIdx, innerRingStart + is + 1);
  }

  const shaftGeo = new THREE.BufferGeometry();
  shaftGeo.setAttribute('position', new THREE.Float32BufferAttribute(shaftPos, 3));
  shaftGeo.setIndex(shaftIdx);
  const smoothShaft = trackGeo(weldAndSmoothGeometry(shaftGeo, 1e-4));
  shaftGeo.dispose();

  const shaftMesh = new THREE.Mesh(smoothShaft, satinMat);
  shaftMesh.castShadow = true;
  shaftMesh.receiveShadow = true;
  group.add(shaftMesh);

  // 3. Recessed Oval Drinking Bore Opening on the flat sipping tip (`image_3c464fb3.png` Lilac top!)
  const boreShape = new THREE.Shape();
  boreShape.absellipse(0, 0, 2.65 * M, 1.45 * M, 0, Math.PI * 2, false, 0);
  const boreGeo = trackGeo(new THREE.ShapeGeometry(boreShape, 40));
  boreGeo.rotateY(Math.PI); // faces -Z outward at tip
  const boreMesh = new THREE.Mesh(boreGeo, cavityDarkMat);
  boreMesh.position.set(0, 0.05 * M, -38.06 * M);
  group.add(boreMesh);

  const boreRimGeo = trackGeo(new THREE.TorusGeometry(2.15 * M, 0.30 * M, 24, 48));
  boreRimGeo.scale(1.28, 0.76, 0.72);
  const boreRimMesh = new THREE.Mesh(boreRimGeo, satinMat);
  boreRimMesh.position.set(0, 0.05 * M, -37.88 * M);
  group.add(boreRimMesh);

  // 4. Smoothly Filleted Protruding Thumb-Lift Tab (`image_36780d0a.png` + `image_246ccbdd.png`)
  const tabShape = new THREE.Shape();
  tabShape.moveTo(-4.0 * M, 0);
  tabShape.lineTo(4.0 * M, 0);
  tabShape.lineTo(3.45 * M, 5.2 * M);
  tabShape.quadraticCurveTo(2.9 * M, 7.5 * M, 0, 7.5 * M);
  tabShape.quadraticCurveTo(-2.9 * M, 7.5 * M, -3.45 * M, 5.2 * M);
  tabShape.closePath();

  const rawTab = new THREE.ExtrudeGeometry(tabShape, {
    depth: 2.1 * M,
    bevelEnabled: true,
    bevelThickness: 0.78 * M,
    bevelSize: 0.65 * M,
    bevelSegments: 8,
    curveSegments: 36,
  });
  rawTab.translate(0, 0, -1.05 * M);
  const tabGeo = trackGeo(weldAndSmoothGeometry(rawTab, 1e-4));
  rawTab.dispose();
  const tabMesh = new THREE.Mesh(tabGeo, satinMat);
  tabMesh.position.set(0, 5.3 * M, -10.2 * M);
  tabMesh.castShadow = true;
  tabMesh.receiveShadow = true;
  group.add(tabMesh);

  // 5. Smoothly Filleted Small Tapered Rear Latch/Stop Nib
  const nibShape = new THREE.Shape();
  nibShape.moveTo(-2.6 * M, 0);
  nibShape.lineTo(2.6 * M, 0);
  nibShape.lineTo(1.3 * M, -2.0 * M);
  nibShape.quadraticCurveTo(0, -2.6 * M, -1.3 * M, -2.0 * M);
  nibShape.closePath();

  const rawNib = new THREE.ExtrudeGeometry(nibShape, {
    depth: 1.4 * M,
    bevelEnabled: true,
    bevelThickness: 0.38 * M,
    bevelSize: 0.34 * M,
    bevelSegments: 6,
    curveSegments: 28,
  });
  rawNib.translate(0, 0, -0.7 * M);
  const nibGeo = trackGeo(weldAndSmoothGeometry(rawNib, 1e-4));
  rawNib.dispose();
  const nibMesh = new THREE.Mesh(nibGeo, satinMat);
  nibMesh.position.set(0, -4.6 * M, -17.6 * M);
  nibMesh.castShadow = true;
  group.add(nibMesh);

  return group;
}

/**
 * Builds the precision-molded Wide Flat-Ribbon C-Bail Carry Handle with Seamless Tangent Continuity
 * & Smooth Recessed Keyhole Slide-Detent Pockets (`bevelSegments: 10, curveSegments: 48`):
 * - Swept C-arch starts tangentially at `z = 18.6 mm` overlapping cleanly over the flat straight section
 *   of the pivot arms (no pinched back-bevel crease at the join!)
 * - High-resolution `128 × 64` swept rounded-rectangle ribbon (`height = 18.4 mm`, `thickness = 4.8 -> 5.65 mm`)
 * - Flush two-layer molded pivot arms with cleanly carved stadium recess & through-cut keyhole slot!
 */
function createExactCStrawHandleBailGroup(
  bodyMat: THREE.Material,
  cavityDarkMat: THREE.Material,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T
): THREE.Group {
  const M = CSTRAW_MM;
  const group = new THREE.Group();
  group.name = 'CStrawCarryHandleBail';

  const xArm = 36.6 * M;
  const zArmJoin = 18.6 * M;
  const zArchPeak = 63.0 * M;
  const bandH = 18.4 * M;
  const armThick = 4.8 * M;

  // 1. Ultra-Smooth Watertight Tangent-Continuous Sweeping C-Arch (`128` path steps × `64` cross-section steps)
  const archSteps = 128;
  const archPts: THREE.Vector3[] = [];
  const archTangents: THREE.Vector2[] = [];
  const rzArch = zArchPeak - zArmJoin;

  for (let i = 0; i <= archSteps; i++) {
    const t = i / archSteps;
    const theta = Math.PI * (1 - t);
    const s = Math.sin(theta);
    const c = Math.cos(theta);
    const x = c * xArm;
    const z = zArmJoin + ((s + 0.08 * s * s * s) / 1.08) * rzArch;
    const dx = s * xArm;
    const dz = -((c + 0.24 * s * s * c) / 1.08) * rzArch;
    const len = Math.hypot(dx, dz) || 1;
    archPts.push(new THREE.Vector3(x, 0, z));
    archTangents.push(new THREE.Vector2(dx / len, dz / len));
  }

  const crossSegs = 64;
  const bailPos: number[] = [];
  const bailIdx: number[] = [];

  for (let i = 0; i <= archSteps; i++) {
    const t = i / archSteps;
    const p = archPts[i];
    const tan = archTangents[i];
    const nx = -tan.y;
    const nz = tan.x;

    // Smooth sin² crown swell so dimensions & tangents match `armThick = 4.8 mm, bandH = 18.4 mm` with 0.00 mm step!
    const crownSwell = Math.sin(t * Math.PI);
    const swellSq = crownSwell * crownSwell;
    const thick = armThick + 0.85 * M * swellSq;
    const height = bandH + 0.35 * M * swellSq;
    const cornerR = 0.72 * M + 0.65 * M * swellSq; // matches pivot arm bevel radius (0.7 mm) seamlessly at join!

    for (let j = 0; j <= crossSegs; j++) {
      const [lr, ly] = sampleRoundedRectCCW(thick, height, cornerR, j / crossSegs);
      bailPos.push(p.x + nx * lr, ly, p.z + nz * lr);
    }
  }

  const cStride = crossSegs + 1;
  for (let i = 0; i < archSteps; i++) {
    for (let j = 0; j < crossSegs; j++) {
      const a = i * cStride + j;
      const b = a + 1;
      const c = a + cStride;
      const d = c + 1;
      bailIdx.push(a, c, b);
      bailIdx.push(b, c, d);
    }
  }

  // Watertight end-caps at both arm joins (i = 0 and i = archSteps) -> 0 open boundary edges!
  const startCapCenterIdx = bailPos.length / 3;
  bailPos.push(archPts[0].x, 0, archPts[0].z);
  for (let j = 0; j < crossSegs; j++) {
    bailIdx.push(startCapCenterIdx, j, j + 1);
  }

  const endCapCenterIdx = bailPos.length / 3;
  bailPos.push(archPts[archSteps].x, 0, archPts[archSteps].z);
  const lastArchRing = archSteps * cStride;
  for (let j = 0; j < crossSegs; j++) {
    bailIdx.push(endCapCenterIdx, lastArchRing + j + 1, lastArchRing + j);
  }

  const bailGeo = new THREE.BufferGeometry();
  bailGeo.setAttribute('position', new THREE.Float32BufferAttribute(bailPos, 3));
  bailGeo.setIndex(bailIdx);
  const smoothBailGeo = trackGeo(weldAndSmoothGeometry(bailGeo, 1e-4));
  bailGeo.dispose();

  const bailMesh = new THREE.Mesh(smoothBailGeo, bodyMat);
  bailMesh.castShadow = true;
  bailMesh.receiveShadow = true;
  group.add(bailMesh);

  // 2. Left & Right Precision-Molded Straight Pivot Arms (`z = 0 .. +18.9 mm`) with Zero-Fold Recessed Keyhole Pockets!
  // Rear edge sits flush inside the overlapping C-arch start (`zArmJoin = 18.6 mm`) with zero vertex deformation.
  const armLenZ = 18.55 * M;

  const makeArmOuterShape = (bevelPad: number): THREE.Shape => {
    const r = bandH * 0.5 - bevelPad - 0.02 * M;
    const s = new THREE.Shape();
    s.moveTo(0, -r);
    s.lineTo(armLenZ, -r);
    s.lineTo(armLenZ, r);
    s.lineTo(0, r);
    s.absarc(0, 0, r, Math.PI * 0.5, Math.PI * 1.5, false);
    s.closePath();
    return s;
  };

  // Layer A: Inner structural wall (`thickness = 3.6 mm`) with through-cut keyhole slot
  const coreShape = makeArmOuterShape(0.45 * M);
  const keyholeHole = new THREE.Path();
  const pinR = 5.2 * M;
  const slotHalfH = 1.6 * M;
  const slotEndZ = 16.0 * M;
  const joinAng = Math.asin(slotHalfH / pinR);
  keyholeHole.absarc(0, 0, pinR, -joinAng, joinAng, true);
  keyholeHole.lineTo(slotEndZ - slotHalfH, slotHalfH);
  keyholeHole.absarc(slotEndZ - slotHalfH, 0, slotHalfH, Math.PI * 0.5, -Math.PI * 0.5, true);
  keyholeHole.lineTo(Math.cos(joinAng) * pinR, -slotHalfH);
  keyholeHole.closePath();
  coreShape.holes.push(keyholeHole);

  const rawCoreGeo = new THREE.ExtrudeGeometry(coreShape, {
    depth: 2.2 * M,
    bevelEnabled: true,
    bevelThickness: 0.7 * M,
    bevelSize: 0.45 * M,
    bevelSegments: 10,
    curveSegments: 48,
  });
  rawCoreGeo.translate(0, 0, -1.1 * M);
  rawCoreGeo.rotateY(-Math.PI * 0.5);
  const coreGeo = trackGeo(weldAndSmoothGeometry(rawCoreGeo, 1e-4));
  rawCoreGeo.dispose();

  // Layer B: Outer flush skin (`thickness = 1.8 mm`) with smooth recessed stadium pocket cutout
  const skinShape = makeArmOuterShape(0.42 * M);
  const pocketHole = new THREE.Path();
  const pR = 6.25 * M;
  const pSlotHalfH = 3.55 * M;
  const pEndZ = 17.55 * M;
  const pJoinAng = Math.asin(pSlotHalfH / pR);
  pocketHole.absarc(0, 0, pR, -pJoinAng, pJoinAng, true);
  pocketHole.lineTo(pEndZ - pSlotHalfH, pSlotHalfH);
  pocketHole.absarc(pEndZ - pSlotHalfH, 0, pSlotHalfH, Math.PI * 0.5, -Math.PI * 0.5, true);
  pocketHole.lineTo(Math.cos(pJoinAng) * pR, -pSlotHalfH);
  pocketHole.closePath();
  skinShape.holes.push(pocketHole);

  const rawSkinGeo = new THREE.ExtrudeGeometry(skinShape, {
    depth: 0.8 * M,
    bevelEnabled: true,
    bevelThickness: 0.5 * M,
    bevelSize: 0.42 * M,
    bevelSegments: 10,
    curveSegments: 48,
  });
  rawSkinGeo.translate(0, 0, -0.4 * M);
  rawSkinGeo.rotateY(-Math.PI * 0.5);
  const skinGeo = trackGeo(weldAndSmoothGeometry(rawSkinGeo, 1e-4));
  rawSkinGeo.dispose();

  const slotBackingGeo = trackGeo(new THREE.BoxGeometry(0.35 * M, 4.0 * M, 11.0 * M));

  for (const side of [-1, 1] as const) {
    const core = new THREE.Mesh(coreGeo, bodyMat);
    core.position.set(side * 36.0 * M, 0, 0);
    core.castShadow = true;
    core.receiveShadow = true;
    group.add(core);

    const skin = new THREE.Mesh(skinGeo, bodyMat);
    skin.position.set(side * 38.1 * M, 0, 0);
    skin.castShadow = true;
    skin.receiveShadow = true;
    group.add(skin);

    const backing = new THREE.Mesh(slotBackingGeo, cavityDarkMat);
    backing.position.set(side * 34.4 * M, 0, 10.6 * M);
    group.add(backing);
  }

  return group;
}

/** Helical internal wide-mouth bottle threads inside the underside bore. */
function createInternalThreadsGeometry(): THREE.BufferGeometry {
  const M = CSTRAW_MM;
  const turns = 3.1;
  const steps = 180;
  const rInner = 28.6 * M;
  const yStart = 3.8 * M;
  const yEnd = 17.8 * M;

  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * turns * Math.PI * 2;
    const y = yStart + t * (yEnd - yStart);
    const lead = Math.min(1, t * 14, (1 - t) * 14);
    const r = rInner + (1 - lead) * 0.72 * M;
    pts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, steps, 0.82 * M, 12, false);
}

/**
 * Constructs the standalone, millimeter-accurate, mechanically articulated 3D **Lizzard C-Straw Lid**
 * calibrated directly to all 4 macro photographs (`image_36780d0a.png`, `image_eb854c1d.png`,
 * `image_246ccbdd.png`, `image_3c464fb3.png`).
 */
export function createStandaloneCStrawLid(
  flowTextures: FlowLidTextureBundle,
  initialColor: CStrawLidColorSpec = CSTRAW_LID_COLORS[0]
): CStrawLidRig {
  const M = CSTRAW_MM;
  const disposables: Array<{ dispose: () => void }> = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  // =========================================================================
  // 1. CALIBRATED SILKY-MATTE INJECTION-MOLDED POLYPROPYLENE PBR MATERIALS
  // =========================================================================
  const bodyMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialColor.hex),
      roughness: initialColor.roughness,
      metalness: 0.02,
      normalMap: flowTextures.moldGrainNormal,
      normalScale: new THREE.Vector2(0.06, 0.06),
      roughnessMap: flowTextures.moldGrainRoughness,
      clearcoat: 0.10,
      clearcoatRoughness: 0.42,
      envMapIntensity: 1.0,
    })
  );

  // Smooth satin finish for lip-contact flip-up straw mouthpiece & detachable straw tube
  const satinSpoutMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialColor.hex),
      roughness: Math.max(0.28, initialColor.roughness - 0.12),
      metalness: 0.02,
      clearcoat: 0.14,
      clearcoatRoughness: 0.30,
      envMapIntensity: 1.05,
    })
  );

  const cavityDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#090a0d'),
      roughness: 0.90,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
  );

  const siliconeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ced9e8'),
      roughness: 0.36,
      metalness: 0.0,
      clearcoat: 0.22,
      clearcoatRoughness: 0.34,
      transparent: true,
      opacity: 0.92,
      envMapIntensity: 0.95,
    })
  );

  // =========================================================================
  // 2. ROOT & MAIN WIDE-MOUTH CYLINDRICAL LID BASE (`Ø 68.0 mm`, height `34.2 mm`)
  // =========================================================================
  const root = new THREE.Group();
  root.name = 'LizzardCStrawLidRoot';

  const baseGroup = new THREE.Group();
  baseGroup.name = 'CStrawLidBase';
  root.add(baseGroup);

  // Precision-filleted multi-radius cylindrical lower skirt (`160` radial segments, smooth collar fillet!)
  const lowerProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.001, 20.2 * M),
    new THREE.Vector2(26.6 * M, 20.2 * M),
    new THREE.Vector2(27.0 * M, 20.8 * M),
    new THREE.Vector2(29.8 * M, 20.8 * M),
    new THREE.Vector2(29.8 * M, 18.8 * M),
    new THREE.Vector2(28.8 * M, 18.4 * M),
    new THREE.Vector2(28.8 * M, 1.0 * M),
    new THREE.Vector2(29.1 * M, 0.3 * M),
    new THREE.Vector2(29.6 * M, 0.0),
    new THREE.Vector2(31.4 * M, 0.0),
    // Smooth rounded bottom rim edge
    new THREE.Vector2(31.85 * M, 0.22 * M),
    new THREE.Vector2(32.10 * M, 0.72 * M),
    new THREE.Vector2(32.12 * M, 4.15 * M),
    // Smoothly machined stepped collar flare (`y = 4.15 .. 7.4 mm`, zero harsh crease!)
    new THREE.Vector2(32.24 * M, 4.75 * M),
    new THREE.Vector2(32.52 * M, 5.35 * M),
    new THREE.Vector2(32.92 * M, 6.00 * M),
    new THREE.Vector2(33.28 * M, 6.75 * M),
    new THREE.Vector2(33.52 * M, 7.65 * M),
    new THREE.Vector2(33.66 * M, 9.20 * M),
    new THREE.Vector2(33.80 * M, 12.50 * M),
    new THREE.Vector2(33.92 * M, 17.50 * M),
    new THREE.Vector2(33.99 * M, 21.80 * M),
    new THREE.Vector2(34.00 * M, 23.30 * M), // exact edge-to-edge join with top deck!
  ];
  const lowerMesh = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(lowerProfile, 160)),
    bodyMat
  );
  lowerMesh.castShadow = true;
  lowerMesh.receiveShadow = true;
  baseGroup.add(lowerMesh);

  // Precision Hybrid Cartesian-to-Circle Sculpted Top Deck (zero polar sawtooth along trough & bridge!)
  const topDeckMesh = new THREE.Mesh(
    trackGeo(createSculptedCStrawTopDeckGeometry()),
    bodyMat
  );
  topDeckMesh.castShadow = true;
  topDeckMesh.receiveShadow = true;
  baseGroup.add(topDeckMesh);

  // Smoothly Domed Side Pivot Trunnion Bosses (`64` radial segments, 12-point soft convex bevel, bottom-to-top outward normals!)
  const pinHeadProfile: THREE.Vector2[] = [
    new THREE.Vector2(3.80 * M, 0.00 * M),
    new THREE.Vector2(3.80 * M, 1.95 * M),
    new THREE.Vector2(4.25 * M, 2.08 * M),
    new THREE.Vector2(4.65 * M, 2.28 * M),
    new THREE.Vector2(4.65 * M, 3.62 * M),
    new THREE.Vector2(4.60 * M, 3.92 * M),
    new THREE.Vector2(4.45 * M, 4.18 * M),
    new THREE.Vector2(4.18 * M, 4.38 * M),
    new THREE.Vector2(3.75 * M, 4.52 * M),
    new THREE.Vector2(3.05 * M, 4.62 * M),
    new THREE.Vector2(1.80 * M, 4.67 * M),
    new THREE.Vector2(0.001, 4.70 * M),
  ];
  const pinHeadGeo = trackGeo(new THREE.LatheGeometry(pinHeadProfile, 64));

  const pinGapRingGeo = trackGeo(new THREE.CylinderGeometry(5.15 * M, 5.15 * M, 0.8 * M, 48));
  for (const side of [-1, 1] as const) {
    const boss = new THREE.Mesh(pinHeadGeo, bodyMat);
    boss.position.set(side * 33.8 * M, 14.2 * M, 0);
    boss.rotation.z = side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
    boss.castShadow = true;
    boss.receiveShadow = true;
    baseGroup.add(boss);

    const gapRing = new THREE.Mesh(pinGapRingGeo, cavityDarkMat);
    gapRing.position.set(side * 37.3 * M, 14.2 * M, 0);
    gapRing.rotation.z = Math.PI * 0.5;
    baseGroup.add(gapRing);
  }

  // Helical internal wide-mouth bottle threads
  const threadsMesh = new THREE.Mesh(
    trackGeo(createInternalThreadsGeometry()),
    bodyMat
  );
  threadsMesh.receiveShadow = true;
  baseGroup.add(threadsMesh);

  // Underside translucent silicone wide-mouth sealing O-ring gasket
  const oRingGroup = new THREE.Group();
  const oRingMesh = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(28.3 * M, 1.45 * M, 28, 96)),
    siliconeMat
  );
  oRingMesh.rotation.x = Math.PI * 0.5;
  oRingMesh.position.y = 19.6 * M;
  oRingGroup.add(oRingMesh);
  baseGroup.add(oRingGroup);

  // Underside cylindrical straw attachment nipple port aligned directly under the flip-straw pivot (`z = +13.5 mm`)
  const strawPortGroup = new THREE.Group();
  strawPortGroup.position.set(0, 20.2 * M, 13.5 * M);
  baseGroup.add(strawPortGroup);

  const portProfile: THREE.Vector2[] = [
    new THREE.Vector2(3.40 * M, 0.0),
    new THREE.Vector2(3.40 * M, -9.6 * M),
    new THREE.Vector2(3.60 * M, -9.8 * M),
    new THREE.Vector2(4.25 * M, -9.8 * M),
    new THREE.Vector2(4.55 * M, -9.3 * M),
    new THREE.Vector2(4.60 * M, -8.5 * M),
    new THREE.Vector2(4.60 * M, -2.0 * M),
    new THREE.Vector2(5.10 * M, -0.8 * M),
    new THREE.Vector2(6.20 * M, 0.0),
  ];
  const portMesh = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(portProfile, 48)),
    satinSpoutMat
  );
  strawPortGroup.add(portMesh);

  // Detachable color-matched long sipping straw (`Ø 9.2 mm`, length `138 mm`)
  const strawGroup = new THREE.Group();
  strawGroup.position.set(0, 11.4 * M, 13.5 * M);
  baseGroup.add(strawGroup);

  const strawLen = 138.0 * M;
  const strawProfile: THREE.Vector2[] = [
    new THREE.Vector2(3.55 * M, 0),
    new THREE.Vector2(3.55 * M, -strawLen),
    new THREE.Vector2(4.45 * M, -strawLen),
    new THREE.Vector2(4.65 * M, -strawLen + 0.6 * M),
    new THREE.Vector2(4.65 * M, -0.5 * M),
    new THREE.Vector2(4.48 * M, 0),
  ];
  const strawMesh = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(strawProfile, 48)),
    satinSpoutMat
  );
  strawMesh.castShadow = true;
  strawGroup.add(strawMesh);

  // =========================================================================
  // 3. ARTICULATED FLIP-UP DRINKING STRAW MOUTHPIECE (`0° closed -> 98° open`)
  // =========================================================================
  const STRAW_PIVOT_Y = 27.8 * M;
  const STRAW_PIVOT_Z = 13.5 * M;

  const strawPivotGroup = new THREE.Group();
  strawPivotGroup.name = 'FlipStrawPivot';
  strawPivotGroup.position.set(0, STRAW_PIVOT_Y, STRAW_PIVOT_Z);
  root.add(strawPivotGroup);

  const mouthpieceGroup = createFlipStrawMouthpieceGroup(
    bodyMat,
    satinSpoutMat,
    cavityDarkMat,
    trackGeo
  );
  strawPivotGroup.add(mouthpieceGroup);

  // =========================================================================
  // 4. ARTICULATED WIDE C-BAIL CARRY HANDLE (`0°..180°` full swing around side pivot bosses!)
  // =========================================================================
  const HANDLE_PIVOT_Y = 14.2 * M;
  const handlePivotGroup = new THREE.Group();
  handlePivotGroup.name = 'CStrawHandlePivot';
  handlePivotGroup.position.set(0, HANDLE_PIVOT_Y, 0);
  root.add(handlePivotGroup);

  const handleBailGroup = createExactCStrawHandleBailGroup(bodyMat, cavityDarkMat, trackGeo);
  handlePivotGroup.add(handleBailGroup);

  // =========================================================================
  // 5. ARTICULATION & STATE CONTROLLERS
  // =========================================================================
  const setStrawOpenFactor = (t: number) => {
    const clamped = Math.max(0, Math.min(1.03, t));
    strawPivotGroup.rotation.x = THREE.MathUtils.degToRad(clamped * 98);
  };

  const setHandleAngleDeg = (deg: number) => {
    const clamped = Math.max(0, Math.min(180, deg));
    handlePivotGroup.rotation.x = -THREE.MathUtils.degToRad(clamped);
  };

  const setShowStraw = (visible: boolean) => {
    strawGroup.visible = visible;
  };

  const setExplodeFactor = (t: number) => {
    const e = Math.max(0, Math.min(1, t));
    oRingGroup.position.y = -e * 12.0 * M;
    strawPortGroup.position.y = (20.2 - e * 18.0) * M;
    strawGroup.position.y = (11.4 - e * 38.0) * M;
  };

  const applyColor = (spec: CStrawLidColorSpec) => {
    bodyMat.color.set(spec.hex);
    bodyMat.roughness = spec.roughness;
    satinSpoutMat.color.set(spec.hex);
    satinSpoutMat.roughness = Math.max(0.28, spec.roughness - 0.12);
  };

  // Default closed resting pose with handle arched neatly over sipping-tip side (`image_36780d0a.png`)
  setStrawOpenFactor(0);
  setHandleAngleDeg(155);
  setShowStraw(false);
  setExplodeFactor(0);

  return {
    root,
    hitTargets: {
      strawSpout: strawPivotGroup,
      handle: handlePivotGroup,
    },
    setStrawOpenFactor,
    setHandleAngleDeg,
    setShowStraw,
    setExplodeFactor,
    applyColor,
    dispose: () => {
      for (const d of disposables) {
        d.dispose();
      }
    },
  };
}
