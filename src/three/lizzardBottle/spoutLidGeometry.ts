import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { FlowLidTextureBundle } from './flowLidTextures';
import { LizzardTextureBundle } from './lizzardTextures';
import {
  createLizzardSiliconeBandRig,
  SILICONE_BAND_COLORS,
  SiliconeBandColorSpec,
} from './siliconeBandGeometry';

/** 1 Three.js unit = 10 mm -> write every CAD dimension directly in real millimeters. */
export const SPOUT_MM = 0.1;

export type SpoutHandleVariant = 'easy-grip' | 'classic';

export type SpoutLidColorId =
  | 'matte-black'
  | 'desert-sand'
  | 'mint'
  | 'chalk-white'
  | 'hot-pink';

export interface SpoutLidColorSpec {
  id: SpoutLidColorId;
  label: string;
  hex: string;
  swatchHex: string;
  /** Contrasting soft-touch TPE rubber overmold color for Easy Grip handle */
  gripHex: string;
  roughness: number;
}

export const SPOUT_LID_COLORS: SpoutLidColorSpec[] = [
  {
    id: 'matte-black',
    label: 'Matte Black',
    hex: '#1a1b1f',
    swatchHex: '#1a1b1f',
    gripHex: '#63656d',
    roughness: 0.54,
  },
  {
    id: 'desert-sand',
    label: 'Desert Sand',
    hex: '#b59e8a',
    swatchHex: '#b59e8a',
    gripHex: '#3b4b32',
    roughness: 0.46,
  },
  {
    id: 'mint',
    label: 'Mint',
    hex: '#8fdcc6',
    swatchHex: '#8fdcc6',
    gripHex: '#0d5670',
    roughness: 0.44,
  },
  {
    id: 'chalk-white',
    label: 'Chalk White',
    hex: '#e5e6e8',
    swatchHex: '#e5e6e8',
    gripHex: '#666870',
    roughness: 0.45,
  },
  {
    id: 'hot-pink',
    label: 'Hot Pink',
    hex: '#c92684',
    swatchHex: '#c92684',
    gripHex: '#70164a',
    roughness: 0.44,
  },
];

export interface SpoutLidRig {
  root: THREE.Group;
  hitTargets: {
    twistCap: THREE.Object3D;
    tetherArm: THREE.Object3D;
    handle: THREE.Object3D;
    siliconeBand: THREE.Object3D;
  };
  /** 0 = screwed tight & closed; 0..0.34 = unscrews 540° & lifts; 0.34..1 = flips open 132° around hinge */
  setOpenFactor: (t: number) => void;
  /** 0 = folded down along flask side; 54 = resting studio pose; 82 = Easy Grip raised horizontal; 165 = folded up */
  setHandleAngleDeg: (deg: number) => void;
  /** Live toggle between Easy Grip (wide TPE overmolded loop) and Classic Spout Lid handle */
  setHandleVariant: (variant: SpoutHandleVariant) => void;
  /** 0 = seated snugly inside lid's recessed groove; 1 = stretches & slips off bottom of lid revealing bare groove */
  setBandSlipFactor: (t: number) => void;
  /** 0 = assembled; 1 = explodes base O-ring & twist cap off retaining collar for internal CAD inspection */
  setExplodeFactor: (t: number) => void;
  /** Live color finish switch for the hard PP lid body & Easy Grip TPE liner */
  applyColor: (spec: SpoutLidColorSpec) => void;
  /** Live independent mix-and-match color switch for the removable Lizzard Silicone Band */
  applyBandColor: (spec: SiliconeBandColorSpec) => void;
  /** Upgrade recessed top cap crest with pixel-exact official Lizzard logo SDF */
  setLogoFromImage: (img: HTMLImageElement, maxAnisotropy?: number) => void;
  dispose: () => void;
}

/**
 * Assigns clean distortion-free box-projected UVs based on each vertex's dominant normal axis
 * so normal/roughness maps render evenly across curved molded handles & caps with zero UV streaking.
 */
function ensureSmoothBoxUVs(geo: THREE.BufferGeometry, uvScale = 0.16): void {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const norm = geo.attributes.normal as THREE.BufferAttribute;
  if (!pos || !norm) return;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ax = Math.abs(norm.getX(i));
    const ay = Math.abs(norm.getY(i));
    const az = Math.abs(norm.getZ(i));
    if (ay >= ax && ay >= az) {
      uvs[i * 2] = x * uvScale;
      uvs[i * 2 + 1] = z * uvScale;
    } else if (ax >= ay && ax >= az) {
      uvs[i * 2] = z * uvScale;
      uvs[i * 2 + 1] = y * uvScale;
    } else {
      uvs[i * 2] = x * uvScale;
      uvs[i * 2 + 1] = y * uvScale;
    }
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

/**
 * Conformal Red-Green mesh subdivision (`0` T-junctions, `0` open cracks, `100%` watertight manifold!).
 * Splits every edge longer than `maxEdgeLen` using a shared midpoint table and conformally refines
 * every triangle (3/2/1/0 split edges -> 4/3/2/1 congruent CCW triangles) so subsequent 3D ergonomic
 * handle bends NEVER tear open see-through cracks or triangular shading seams!
 */
function subdivideGeometryForBend(
  src: THREE.BufferGeometry,
  maxEdgeLen: number
): THREE.BufferGeometry {
  const nonIndexed = src.index ? src.toNonIndexed() : src.clone();
  const clean = new THREE.BufferGeometry();
  clean.setAttribute('position', nonIndexed.attributes.position.clone());
  nonIndexed.dispose();

  const welded = mergeVertices(clean, 1e-5);
  clean.dispose();

  const posAttr = welded.attributes.position as THREE.BufferAttribute;
  const verts: number[] = [];
  for (let i = 0; i < posAttr.count; i++) {
    verts.push(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
  }

  const idxAttr = welded.index;
  let indices: number[] = [];
  if (idxAttr) {
    for (let i = 0; i < idxAttr.count; i++) indices.push(idxAttr.getX(i));
  } else {
    for (let i = 0; i < posAttr.count; i++) indices.push(i);
  }
  welded.dispose();

  const distSq = (u: number, v: number) => {
    const dx = verts[u * 3] - verts[v * 3];
    const dy = verts[u * 3 + 1] - verts[v * 3 + 1];
    const dz = verts[u * 3 + 2] - verts[v * 3 + 2];
    return dx * dx + dy * dy + dz * dz;
  };

  const maxLenSq = maxEdgeLen * maxEdgeLen;
  for (let pass = 0; pass < 4; pass++) {
    const edgeMid = new Map<string, number>();
    const edgeKey = (u: number, v: number) => (u < v ? `${u}_${v}` : `${v}_${u}`);

    // Phase 1: Mark every edge longer than maxEdgeLen and allocate ONE shared midpoint vertex
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i],
        b = indices[i + 1],
        c = indices[i + 2];
      const pairs: Array<[number, number]> = [
        [a, b],
        [b, c],
        [c, a],
      ];
      for (const [u, v] of pairs) {
        if (distSq(u, v) > maxLenSq) {
          const k = edgeKey(u, v);
          if (!edgeMid.has(k)) {
            const mIdx = verts.length / 3;
            verts.push(
              (verts[u * 3] + verts[v * 3]) * 0.5,
              (verts[u * 3 + 1] + verts[v * 3 + 1]) * 0.5,
              (verts[u * 3 + 2] + verts[v * 3 + 2]) * 0.5
            );
            edgeMid.set(k, mIdx);
          }
        }
      }
    }

    if (edgeMid.size === 0) break;

    // Phase 2: Conformally refine every triangle according to its split edges (zero T-junctions!)
    const nextIndices: number[] = [];
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i],
        b = indices[i + 1],
        c = indices[i + 2];
      const mab = edgeMid.get(edgeKey(a, b)) ?? -1;
      const mbc = edgeMid.get(edgeKey(b, c)) ?? -1;
      const mca = edgeMid.get(edgeKey(c, a)) ?? -1;
      const splitCount = (mab >= 0 ? 1 : 0) + (mbc >= 0 ? 1 : 0) + (mca >= 0 ? 1 : 0);

      if (splitCount === 0) {
        nextIndices.push(a, b, c);
      } else if (splitCount === 3) {
        nextIndices.push(a, mab, mca, mab, b, mbc, mca, mbc, c, mab, mbc, mca);
      } else if (splitCount === 1) {
        let u0 = a,
          u1 = b,
          u2 = c,
          m01 = mab;
        if (mbc >= 0) {
          u0 = b;
          u1 = c;
          u2 = a;
          m01 = mbc;
        } else if (mca >= 0) {
          u0 = c;
          u1 = a;
          u2 = b;
          m01 = mca;
        }
        nextIndices.push(u0, m01, u2, m01, u1, u2);
      } else {
        // 2 split edges: rotate cyclically so u0-u1 (m01) and u1-u2 (m12) are split, u2-u0 is unsplit
        let u0 = a,
          u1 = b,
          u2 = c,
          m01 = mab,
          m12 = mbc;
        if (mab < 0) {
          u0 = b;
          u1 = c;
          u2 = a;
          m01 = mbc;
          m12 = mca;
        } else if (mbc < 0) {
          u0 = c;
          u1 = a;
          u2 = b;
          m01 = mca;
          m12 = mab;
        }
        // Choose shorter interior diagonal to avoid skinny sliver triangles
        if (distSq(u0, m12) < distSq(u2, m01)) {
          nextIndices.push(u0, m01, m12, m01, u1, m12, u0, m12, u2);
        } else {
          nextIndices.push(u0, m01, u2, m01, u1, m12, m01, m12, u2);
        }
      }
    }
    indices = nextIndices;
  }

  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  out.setIndex(indices);
  return out;
}

/**
 * Welds coincident vertices on indexed or non-indexed meshes, computes smooth continuous
 * injection-molded vertex normals, and assigns clean distortion-free box UVs.
 */
function weldAndSmoothGeometry(src: THREE.BufferGeometry, tolerance = 1e-4): THREE.BufferGeometry {
  const nonIndexed = src.index ? src.toNonIndexed() : src.clone();
  const clean = new THREE.BufferGeometry();
  clean.setAttribute('position', nonIndexed.attributes.position.clone());
  nonIndexed.dispose();
  const welded = mergeVertices(clean, tolerance);
  clean.dispose();
  welded.computeVertexNormals();
  ensureSmoothBoxUVs(welded, 0.16);
  return welded;
}

/**
 * Builds the exact 6-fluted Spout Twist Cap measured millimeter-by-millimeter from
 * `image_e8e7ec5e.png` (pink side), `image_8fcfb2c9.png` (black side), and `image_56aca14a.png` (mint top):
 * - Outer radius: 15.9 mm bottom -> 14.9 mm top, total height: 16.8 mm
 * - 6 vertical thumb-grip channels evenly spaced 60° apart with crisp V-chevron pointed bottom tips
 *   (stopping ~3.2 mm above bottom seating edge!) and framing micro-bevel lips
 * - Channels carve clean radial crown notches into the raised outer ring around a flat circular center dish!
 */
function createExactSpoutTwistCapGeometry(): THREE.BufferGeometry {
  const height = 16.8 * SPOUT_MM;
  const rBottom = 15.9 * SPOUT_MM;
  const rTop = 14.85 * SPOUT_MM;
  const radialSegs = 360;
  const heightSegs = 84;

  const capWall = new THREE.CylinderGeometry(rTop, rBottom, height, radialSegs, heightSegs, true);
  capWall.translate(0, height * 0.5, 0);

  const wellRadius = 10.6 * SPOUT_MM;
  const wellDepth = 1.25 * SPOUT_MM;

  const smootherstep = (t: number) => {
    const c = Math.max(0, Math.min(1, t));
    return c * c * c * (c * (c * 6 - 15) + 10);
  };

  /**
   * Evaluates the softly filleted injection-molded V-chevron thumb-grip grooves
   * seen in `image_7188de21.png` (Mint), `image_439b5610.png` (White), and `image_e8e7ec5e.png` (Pink):
   * wide rounded shoulders, zero razor edges, and smooth top crown scallops.
   */
  const evalFlute = (
    angle: number,
    yNorm: number
  ): { radialCut: number; topCut: number } => {
    const count = 6;
    const step = (Math.PI * 2) / count;
    const phase = Math.PI / 6;
    const shifted = angle - phase;
    const nearest = Math.round(shifted / step) * step;
    const dTheta = Math.abs(shifted - nearest);

    const halfArcBase = 0.158; // slightly wider footprint so rounded shoulders blend gently
    const yVStart = 0.40; // parallel vertical sides begin gently tapering into V-point
    const yVTip = 0.20; // smooth rounded V-tip stopping ~3.3 mm above collar

    let halfArcAtY = halfArcBase;
    if (yNorm < yVTip) {
      halfArcAtY = 0;
    } else if (yNorm < yVStart) {
      const vt = (yNorm - yVTip) / (yVStart - yVTip);
      halfArcAtY = halfArcBase * Math.pow(vt, 0.88);
    }

    let dist = 99;
    if (yNorm >= yVTip) {
      if (halfArcAtY > 0.001) {
        dist = dTheta / halfArcAtY;
      }
      if (yNorm < yVTip + 0.065) {
        const tipFade = (yVTip + 0.065 - yNorm) / 0.065;
        dist = Math.hypot(dist, tipFade * 0.92);
      }
    } else {
      const below = (yVTip - yNorm) / 0.065;
      dist = Math.hypot(dTheta / 0.065, below + 0.92);
    }

    if (dist < 1.0) {
      // Extra-wide silky-smooth quintic shoulder fillet (zero hard-machined edge!)
      const wallT = Math.min(1, (1.0 - dist) / 0.80);
      const smooth = smootherstep(wallT);
      // Soft subtle rounded center pillow inside the V-channel (`image_e8e7ec5e.png` & `image_7188de21.png`)
      const innerIsland =
        yNorm < 0.82
          ? smootherstep(1 - dist / 0.56) * smootherstep((0.82 - yNorm) / 0.20)
          : 0;
      const cutDepth = (0.82 - innerIsland * 0.22) * SPOUT_MM * smooth;
      return {
        radialCut: cutDepth,
        topCut: 0.62 * SPOUT_MM * smooth,
      };
    }
    return { radialCut: 0, topCut: 0 };
  };

  // Sculpt cylindrical outer wall
  const pos = capWall.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.01) continue;

    const yNorm = Math.max(0, Math.min(1, y / height));
    const angle = Math.atan2(x, z);

    let rMod = 0;
    let yMod = 0;

    // Soft rounded upper crown fillet (ends cleanly at y = height - 0.24 - fl.topCut to weld 100% seamlessly to topGeo!)
    if (yNorm > 0.84) {
      const t = (yNorm - 0.84) / 0.16;
      rMod -= 1.08 * SPOUT_MM * t * t;
      yMod -= 0.24 * SPOUT_MM * t * t;
    }
    // Smooth lower seating chamfer
    if (yNorm < 0.06) {
      const t = (0.06 - yNorm) / 0.06;
      rMod -= 0.36 * SPOUT_MM * t * t;
    }

    const fl = evalFlute(angle, yNorm);
    rMod -= fl.radialCut;

    if (yNorm > 0.82) {
      const topBlend = smootherstep((yNorm - 0.82) / 0.18);
      yMod -= fl.topCut * topBlend;
    }

    const s = (r + rMod) / r;
    pos.setXYZ(i, x * s, y + yMod, z * s);
  }

  // Build top notched crown ring + flat recessed circular center dish (exact edge-to-edge join with capWall!)
  const topRings = 36;
  const topPositions: number[] = [];
  const topIndices: number[] = [];
  const rOuterTop = rTop - 1.08 * SPOUT_MM;

  for (let ir = 0; ir <= topRings; ir++) {
    const frac = ir / topRings;
    const rBase = frac * rOuterTop;

    for (let is = 0; is <= radialSegs; is++) {
      const angle = (is / radialSegs) * Math.PI * 2;
      const fl = evalFlute(angle, 1.0);

      const outerInf = smootherstep((frac - 0.66) / 0.34);
      const rActual = rBase - fl.radialCut * outerInf;

      let yActual = height - wellDepth;
      if (rBase > wellRadius) {
        const rampT = Math.min(1, (rBase - wellRadius) / (1.85 * SPOUT_MM));
        const smooth = smootherstep(rampT);
        yActual = height - wellDepth + wellDepth * smooth;
        if (frac > 0.86) {
          const edgeT = (frac - 0.86) / 0.14;
          yActual -= 0.24 * SPOUT_MM * edgeT * edgeT;
        }
        yActual -= fl.topCut * smooth;
      }

      topPositions.push(rActual * Math.sin(angle), yActual, rActual * Math.cos(angle));
    }
  }

  const stride = radialSegs + 1;
  for (let ir = 0; ir < topRings; ir++) {
    for (let is = 0; is < radialSegs; is++) {
      const a = ir * stride + is;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      topIndices.push(a, c, b);
      topIndices.push(b, c, d);
    }
  }

  const topGeo = new THREE.BufferGeometry();
  topGeo.setAttribute('position', new THREE.Float32BufferAttribute(topPositions, 3));
  topGeo.setIndex(topIndices);

  // Merge wall + top crown and weld shared vertices for seamless smooth injection-molded shading!
  const wNI = capWall.toNonIndexed();
  const tNI = topGeo.toNonIndexed();
  const wP = wNI.attributes.position as THREE.BufferAttribute;
  const tP = tNI.attributes.position as THREE.BufferAttribute;

  const totalVerts = wP.count + tP.count;
  const mergedP = new Float32Array(totalVerts * 3);
  mergedP.set(wP.array as Float32Array, 0);
  mergedP.set(tP.array as Float32Array, wP.count * 3);

  capWall.dispose();
  topGeo.dispose();
  wNI.dispose();
  tNI.dispose();

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(mergedP, 3));
  const smoothed = weldAndSmoothGeometry(merged, 2e-4);
  merged.dispose();
  return smoothed;
}

/**
 * Builds the exact dual-window ergonomic flared carry handle measured pixel-for-pixel from
 * `image_56aca14a.png` (top-down mint), `image_8fcfb2c9.png` (side black), and `image_ac6c4314.png` (3/4 black):
 * - Twin narrow hinge neck struts (outer width 18.8 mm) framing rectangular neck window #1 (11.2 × 11.4 mm)
 * - Smooth concave shoulder flare into parallel-sided rounded-square finger loop (outer width 36.4 mm, reach 45.5 mm)
 * - Molded stepped lightening channels running along both side rails (top & underside!)
 * - Clean 36° ergonomic downward elbow bend right at the flared shoulder bridge!
 */
function createExactSpoutHandleGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();

  // X = distance outward from hinge pin (mm -> scene units), Y = lateral Z half-width!
  shape.moveTo(0.8 * SPOUT_MM, 9.2 * SPOUT_MM);
  shape.lineTo(13.8 * SPOUT_MM, 9.2 * SPOUT_MM);
  // Smooth ergonomic shoulder flare into parallel-sided rounded-square loop (`image_56aca14a.png`)
  shape.bezierCurveTo(
    16.6 * SPOUT_MM,
    9.2 * SPOUT_MM,
    17.4 * SPOUT_MM,
    18.2 * SPOUT_MM,
    21.8 * SPOUT_MM,
    18.2 * SPOUT_MM
  );
  shape.lineTo(40.2 * SPOUT_MM, 18.0 * SPOUT_MM);
  // Gently arched outer finger crossbar
  shape.quadraticCurveTo(45.0 * SPOUT_MM, 17.4 * SPOUT_MM, 45.6 * SPOUT_MM, 10.4 * SPOUT_MM);
  shape.quadraticCurveTo(46.2 * SPOUT_MM, 0, 45.6 * SPOUT_MM, -10.4 * SPOUT_MM);
  shape.quadraticCurveTo(45.0 * SPOUT_MM, -17.4 * SPOUT_MM, 40.2 * SPOUT_MM, -18.0 * SPOUT_MM);
  shape.lineTo(21.8 * SPOUT_MM, -18.2 * SPOUT_MM);
  shape.bezierCurveTo(
    17.4 * SPOUT_MM,
    -18.2 * SPOUT_MM,
    16.6 * SPOUT_MM,
    -9.2 * SPOUT_MM,
    13.8 * SPOUT_MM,
    -9.2 * SPOUT_MM
  );
  shape.lineTo(0.8 * SPOUT_MM, -9.2 * SPOUT_MM);
  shape.closePath();

  // Window Cutout #1: Crisp rounded-rectangle neck slot (`image_56aca14a.png`)
  const w1 = new THREE.Path();
  const w1x0 = 3.6 * SPOUT_MM,
    w1x1 = 13.6 * SPOUT_MM,
    w1hw = 5.4 * SPOUT_MM,
    w1r = 2.0 * SPOUT_MM;
  w1.moveTo(w1x0 + w1r, -w1hw);
  w1.lineTo(w1x1 - w1r, -w1hw);
  w1.quadraticCurveTo(w1x1, -w1hw, w1x1, -w1hw + w1r);
  w1.lineTo(w1x1, w1hw - w1r);
  w1.quadraticCurveTo(w1x1, w1hw, w1x1 - w1r, w1hw);
  w1.lineTo(w1x0 + w1r, w1hw);
  w1.quadraticCurveTo(w1x0, w1hw, w1x0, w1hw - w1r);
  w1.lineTo(w1x0, -w1hw + w1r);
  w1.quadraticCurveTo(w1x0, -w1hw, w1x0 + w1r, -w1hw);
  w1.closePath();
  shape.holes.push(w1);

  // Window Cutout #2: Wide rounded-square 2-finger opening (`image_56aca14a.png`)
  const w2 = new THREE.Path();
  const w2x0 = 20.4 * SPOUT_MM,
    w2x1 = 41.2 * SPOUT_MM,
    w2hw = 12.6 * SPOUT_MM,
    w2r = 3.2 * SPOUT_MM;
  w2.moveTo(w2x0 + w2r, -w2hw);
  w2.lineTo(w2x1 - w2r, -w2hw);
  w2.quadraticCurveTo(w2x1 + 0.6 * SPOUT_MM, -w2hw, w2x1 + 0.8 * SPOUT_MM, -w2hw + w2r);
  w2.quadraticCurveTo(w2x1 + 1.3 * SPOUT_MM, 0, w2x1 + 0.8 * SPOUT_MM, w2hw - w2r);
  w2.quadraticCurveTo(w2x1 + 0.6 * SPOUT_MM, w2hw, w2x1 - w2r, w2hw);
  w2.lineTo(w2x0 + w2r, w2hw);
  w2.quadraticCurveTo(w2x0, w2hw, w2x0, w2hw - w2r);
  w2.lineTo(w2x0, -w2hw + w2r);
  w2.quadraticCurveTo(w2x0, -w2hw, w2x0 + w2r, -w2hw);
  w2.closePath();
  shape.holes.push(w2);

  // Extrude strap thickness (`~3.8 mm` total with silky 8-segment molded fillets!)
  const rawExtrude = new THREE.ExtrudeGeometry(shape, {
    depth: 2.3 * SPOUT_MM,
    bevelEnabled: true,
    bevelThickness: 0.76 * SPOUT_MM,
    bevelSize: 0.56 * SPOUT_MM,
    bevelSegments: 8,
    curveSegments: 48,
  });
  rawExtrude.translate(0, 0, -1.15 * SPOUT_MM);

  const fineGeo = subdivideGeometryForBend(rawExtrude, 2.2 * SPOUT_MM);
  rawExtrude.dispose();

  const pos = fineGeo.attributes.position as THREE.BufferAttribute;
  const sBendStart = 15.2 * SPOUT_MM;
  const bendAngle = THREE.MathUtils.degToRad(36);
  const bendRadius = 5.6 * SPOUT_MM;
  const bendArcLen = bendRadius * bendAngle;

  const smoothstep = (e0: number, e1: number, v: number) => {
    const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  };

  for (let i = 0; i < pos.count; i++) {
    const s = pos.getX(i);
    const widthZ = pos.getY(i);
    let thickY = pos.getZ(i);

    // Gently sculpted smooth molded lightening recess along both outer parallel rails (zero hard crease!)
    const absZ = Math.abs(widthZ);
    const absT = Math.abs(thickY);
    if (absT > 0.9 * SPOUT_MM && s > 20.0 * SPOUT_MM && s < 42.0 * SPOUT_MM) {
      const railCenterZ = 15.4 * SPOUT_MM;
      const dRail = Math.abs(absZ - railCenterZ);
      if (dRail < 1.65 * SPOUT_MM) {
        const g = smoothstep(0, 1, 1 - dRail / (1.65 * SPOUT_MM));
        const endFade =
          smoothstep(20.0 * SPOUT_MM, 23.5 * SPOUT_MM, s) *
          smoothstep(42.0 * SPOUT_MM, 38.5 * SPOUT_MM, s);
        thickY -= Math.sign(thickY) * 0.34 * SPOUT_MM * g * endFade;
      }
    }

    let outX: number;
    let outY: number;

    if (s <= sBendStart) {
      outX = -s;
      outY = thickY;
    } else if (s < sBendStart + bendArcLen) {
      const ds = s - sBendStart;
      const phi = ds / bendRadius;
      const rEff = bendRadius + thickY;
      outX = -(sBendStart + rEff * Math.sin(phi));
      outY = -bendRadius + rEff * Math.cos(phi);
    } else {
      const dsAfter = s - (sBendStart + bendArcLen);
      const rEff = bendRadius + thickY;
      const xArcEnd = sBendStart + rEff * Math.sin(bendAngle);
      const yArcEnd = -bendRadius + rEff * Math.cos(bendAngle);
      outX = -(xArcEnd + dsAfter * Math.cos(bendAngle));
      outY = yArcEnd - dsAfter * Math.sin(bendAngle);
    }

    pos.setXYZ(i, outX, outY + 1.15 * SPOUT_MM, widthZ);
  }

  // Weld vertices before computing normals so curved bend & fillets render with buttery-smooth shading!
  const smoothed = weldAndSmoothGeometry(fineGeo, 1e-4);
  fineGeo.dispose();
  return smoothed;
}

/**
 * Evaluates the exact 3D ergonomic S-curve spine of the Spout Lid Easy Grip handle
 * measured from `image_7188de21.png` (Mint/Teal raised side) and `image_439b5610.png` (White/Gray resting side):
 * - Neck (`0..10 mm`): rises gently `+18°` out of hinge pin (becomes `+46°` when pivoted up to `82°`!)
 * - Shoulder elbow (`10..16.5 mm`): curves cleanly down to `-26°`
 * - Ergonomic loop & curled finger cradle (`16.5..52.8 mm`): sweeps smoothly back upward to `+18°` at outer tip!
 */
interface EasyGripSpineSample {
  x: number;
  y: number;
  nx: number;
  ny: number;
  thickScale: number;
}

function buildEasyGripSpineTable(maxSmm = 56, samples = 224): EasyGripSpineSample[] {
  const table: EasyGripSpineSample[] = [];
  const ds = (maxSmm / samples) * SPOUT_MM;

  const evalAngleRad = (sMm: number): number => {
    const smoothstep = (e0: number, e1: number, v: number) => {
      const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0)));
      return t * t * (3 - 2 * t);
    };
    // Tangent angle upward from -X axis (positive = lifts into +Y, negative = slopes down into -Y)
    const neckUp = 18;
    const elbowDrop = -44 * smoothstep(7.5, 16.5, sMm); // 18 -> -26 deg
    const cradleLift = 44 * smoothstep(22.0, 51.5, sMm); // -26 -> +18 deg ergonomic upward tip scoop
    return THREE.MathUtils.degToRad(neckUp + elbowDrop + cradleLift);
  };

  const evalThickScale = (sMm: number): number => {
    const smoothstep = (e0: number, e1: number, v: number) => {
      const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0)));
      return t * t * (3 - 2 * t);
    };
    // Sturdy 4.6 mm neck struts -> plump 8.0 mm mid-loop -> plush 9.8 mm outer finger cushion!
    return 0.56 + 0.42 * smoothstep(8.2, 15.5, sMm) + 0.22 * smoothstep(22.0, 48.0, sMm);
  };

  let curX = 0;
  let curY = 0;
  for (let i = 0; i <= samples; i++) {
    const sMm = (i / samples) * maxSmm;
    const ang = evalAngleRad(sMm);
    const tx = -Math.cos(ang);
    const ty = Math.sin(ang);
    // Outward upward normal perpendicular to tangent (for thickY > 0 -> +Y side)
    const nx = Math.sin(ang);
    const ny = Math.cos(ang);
    table.push({
      x: curX,
      y: curY,
      nx,
      ny,
      thickScale: evalThickScale(sMm),
    });
    curX += tx * ds;
    curY += ty * ds;
  }
  return table;
}

const EASY_GRIP_SPINE_TABLE = buildEasyGripSpineTable(56, 224);

function deformEasyGripGeometry(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const fineGeo = subdivideGeometryForBend(geo, 2.2 * SPOUT_MM);
  const pos = fineGeo.attributes.position as THREE.BufferAttribute;
  const maxSmm = 56;
  const nSegs = EASY_GRIP_SPINE_TABLE.length - 1;

  for (let i = 0; i < pos.count; i++) {
    const sUnits = pos.getX(i);
    const widthZ = pos.getY(i);
    const thickY = pos.getZ(i);

    const sMm = Math.max(0, Math.min(maxSmm, sUnits / SPOUT_MM));
    const fIdx = (sMm / maxSmm) * nSegs;
    const idx0 = Math.min(nSegs, Math.floor(fIdx));
    const idx1 = Math.min(nSegs, idx0 + 1);
    const frac = fIdx - idx0;

    const a = EASY_GRIP_SPINE_TABLE[idx0];
    const b = EASY_GRIP_SPINE_TABLE[idx1];

    const sx = a.x + (b.x - a.x) * frac;
    const sy = a.y + (b.y - a.y) * frac;
    const nx = a.nx + (b.nx - a.nx) * frac;
    const ny = a.ny + (b.ny - a.ny) * frac;
    const nLen = Math.hypot(nx, ny) || 1;
    const tScale = a.thickScale + (b.thickScale - a.thickScale) * frac;

    const off = thickY * tScale;
    const outX = sx + (nx / nLen) * off;
    const outY = sy + (ny / nLen) * off + 0.8 * SPOUT_MM;

    pos.setXYZ(i, outX, outY, widthZ);
  }

  // Weld vertices so Easy Grip S-curve & rounded pillowed rails shade silky-smooth with zero triangular faceting!
  const smoothed = weldAndSmoothGeometry(fineGeo, 1e-4);
  fineGeo.dispose();
  return smoothed;
}

/**
 * Helper tracing the exact wide inverted-trapezoid rounded-D contour of the Easy Grip handle
 * measured from `image_41e7dc1a.png` (Sand/Olive top-down) and `image_db1a158a.png` (Black/Gray top-down).
 * Always pass `ccw = true` for outer `THREE.Shape` contours and `ccw = false` for inner `THREE.Path` holes
 * so Three.js `ExtrudeGeometry` generates 100% watertight outward-facing inner side walls & bevels!
 */
function traceEasyGripLoopContour(
  target: THREE.Shape | THREE.Path,
  insetMm: number,
  ccw: boolean
): void {
  const M = SPOUT_MM;
  const sBot = (10.4 + insetMm * 0.78) * M;
  const hwBot = Math.max(5.5, 14.8 - insetMm * 0.62) * M;
  const hwMid = Math.max(9.0, 29.4 - insetMm * 1.0) * M;
  const sPeak = (52.4 - insetMm * 1.08) * M;
  const sShoulder = (50.6 - insetMm * 1.05) * M;
  const hwTop = Math.max(7.5, 17.6 - insetMm * 0.78) * M;
  const sWide = (34.8 - insetMm * 0.10) * M;

  if (ccw) {
    // Counter-clockwise (positive area): bottom -> -Y side -> top arch -> +Y side -> bottom
    target.moveTo(sBot, 0);
    target.lineTo(sBot, -hwBot * 0.78);
    target.quadraticCurveTo(sBot + 0.4 * M, -(hwBot + 1.8 * M), sBot + 4.4 * M, -(hwBot + 4.8 * M));
    target.bezierCurveTo(
      sBot + 9.2 * M,
      -(hwBot + 8.6 * M),
      sWide - 8.2 * M,
      -hwMid,
      sWide,
      -hwMid
    );
    target.bezierCurveTo(
      sWide + 8.8 * M,
      -hwMid,
      sShoulder - 0.6 * M,
      -(hwMid - 2.6 * M),
      sShoulder,
      -hwTop
    );
    target.quadraticCurveTo(sPeak + 0.6 * M, 0, sShoulder, hwTop);
    target.bezierCurveTo(
      sShoulder - 0.6 * M,
      hwMid - 2.6 * M,
      sWide + 8.8 * M,
      hwMid,
      sWide,
      hwMid
    );
    target.bezierCurveTo(
      sWide - 8.2 * M,
      hwMid,
      sBot + 9.2 * M,
      hwBot + 8.6 * M,
      sBot + 4.4 * M,
      hwBot + 4.8 * M
    );
    target.quadraticCurveTo(sBot + 0.4 * M, hwBot + 1.8 * M, sBot, hwBot * 0.78);
    target.closePath();
  } else {
    // Clockwise (negative area, for holes): bottom -> +Y side -> top arch -> -Y side -> bottom
    target.moveTo(sBot, 0);
    target.lineTo(sBot, hwBot * 0.78);
    target.quadraticCurveTo(sBot + 0.4 * M, hwBot + 1.8 * M, sBot + 4.4 * M, hwBot + 4.8 * M);
    target.bezierCurveTo(
      sBot + 9.2 * M,
      hwBot + 8.6 * M,
      sWide - 8.2 * M,
      hwMid,
      sWide,
      hwMid
    );
    target.bezierCurveTo(
      sWide + 8.8 * M,
      hwMid,
      sShoulder - 0.6 * M,
      hwMid - 2.6 * M,
      sShoulder,
      hwTop
    );
    target.quadraticCurveTo(sPeak + 0.6 * M, 0, sShoulder, -hwTop);
    target.bezierCurveTo(
      sShoulder - 0.6 * M,
      -(hwMid - 2.6 * M),
      sWide + 8.8 * M,
      -hwMid,
      sWide,
      -hwMid
    );
    target.bezierCurveTo(
      sWide - 8.2 * M,
      -hwMid,
      sBot + 9.2 * M,
      -(hwBot + 8.6 * M),
      sBot + 4.4 * M,
      -(hwBot + 4.8 * M)
    );
    target.quadraticCurveTo(sBot + 0.4 * M, -(hwBot + 1.8 * M), sBot, -hwBot * 0.78);
    target.closePath();
  }
}

/**
 * Builds BOTH parts of the two-shot overmolded **Spout Lid Easy Grip** handle:
 * 1. `outerGeo`: Hard matte polypropylene structural neck + wide flared outer frame (`58.8 mm` wide, plump pillowed 8.3–9.9 mm cross-section).
 * 2. `gripGeo`: Contrasting velvety soft-touch TPE rubber inner cushion ring matching the exact same full 8.3–9.9 mm vertical thickness with 100% solid inward-facing inner finger walls!
 */
function createExactEasyGripHandleGeometries(): {
  outerGeo: THREE.BufferGeometry;
  gripGeo: THREE.BufferGeometry;
} {
  const M = SPOUT_MM;

  // --- 1. Hard Polypropylene Structural Outer Frame + Twin Hinge Neck Struts (CCW outer, CW holes!) ---
  const outerShape = new THREE.Shape();
  outerShape.moveTo(0.8 * M, -9.1 * M);
  outerShape.lineTo(7.4 * M, -9.1 * M);
  // Smooth generous molded shoulder flare (curvature radius > bevelSize -> zero bevel self-intersection!)
  outerShape.bezierCurveTo(9.8 * M, -9.1 * M, 10.2 * M, -13.6 * M, 12.6 * M, -17.6 * M);
  outerShape.bezierCurveTo(15.6 * M, -22.2 * M, 24.4 * M, -28.4 * M, 34.8 * M, -28.4 * M);
  outerShape.bezierCurveTo(43.2 * M, -28.4 * M, 49.2 * M, -25.6 * M, 49.7 * M, -17.0 * M);
  outerShape.quadraticCurveTo(52.0 * M, 0, 49.7 * M, 17.0 * M);
  outerShape.bezierCurveTo(49.2 * M, 25.6 * M, 43.2 * M, 28.4 * M, 34.8 * M, 28.4 * M);
  outerShape.bezierCurveTo(24.4 * M, 28.4 * M, 15.6 * M, 22.2 * M, 12.6 * M, 17.6 * M);
  outerShape.bezierCurveTo(10.2 * M, 13.6 * M, 9.8 * M, 9.1 * M, 7.4 * M, 9.1 * M);
  outerShape.lineTo(0.8 * M, 9.1 * M);
  outerShape.closePath();

  // Neck Window Cutout #1 (CW hole, `s = 2.6 .. 9.0 mm`, `width = 9.4 mm`)
  const neckWin = new THREE.Path();
  const nx0 = 2.6 * M,
    nx1 = 9.0 * M,
    nhw = 4.7 * M,
    nr = 1.6 * M;
  neckWin.moveTo(nx0 + nr, nhw);
  neckWin.lineTo(nx1 - nr, nhw);
  neckWin.quadraticCurveTo(nx1, nhw, nx1, nhw - nr);
  neckWin.lineTo(nx1, -nhw + nr);
  neckWin.quadraticCurveTo(nx1, -nhw, nx1 - nr, -nhw);
  neckWin.lineTo(nx0 + nr, -nhw);
  neckWin.quadraticCurveTo(nx0, -nhw, nx0, -nhw + nr);
  neckWin.lineTo(nx0, nhw - nr);
  neckWin.quadraticCurveTo(nx0, nhw, nx0 + nr, nhw);
  neckWin.closePath();
  outerShape.holes.push(neckWin);

  // Main Cutout inside PP Frame (CW hole at `inset = 4.12 mm`; bevelSize `0.62 mm` brings PP inner edge cleanly to `3.50 mm`!)
  const ppInnerHole = new THREE.Path();
  traceEasyGripLoopContour(ppInnerHole, 4.12, false);
  outerShape.holes.push(ppInnerHole);

  const rawOuter = new THREE.ExtrudeGeometry(outerShape, {
    depth: 4.7 * M,
    bevelEnabled: true,
    bevelThickness: 1.8 * M,
    bevelSize: 0.62 * M,
    bevelSegments: 8,
    curveSegments: 48,
  });
  rawOuter.translate(0, 0, -2.35 * M);
  const outerGeo = deformEasyGripGeometry(rawOuter);
  rawOuter.dispose();

  // --- 2. Overmolded Soft-Touch TPE Rubber Inner Cushion Liner (CCW outer, CW inner hole!) ---
  // Matches the EXACT SAME full vertical thickness (`4.7 + 2*1.76 = 8.22 mm` -> up to `9.9 mm` at finger-carry tip!)
  // With bevelSize = 0.58 mm: outer contour at inset 4.02 -> expands to 3.44 mm (interlocks seamlessly into PP at 3.50 mm!),
  // inner hole at inset 6.45 -> contracts to 7.03 mm (exact 44.7 mm inner 3-finger opening, zero self-intersection!).
  const gripShape = new THREE.Shape();
  traceEasyGripLoopContour(gripShape, 4.02, true);
  const fingerHole = new THREE.Path();
  traceEasyGripLoopContour(fingerHole, 6.45, false);
  gripShape.holes.push(fingerHole);

  const rawGrip = new THREE.ExtrudeGeometry(gripShape, {
    depth: 4.7 * M,
    bevelEnabled: true,
    bevelThickness: 1.76 * M,
    bevelSize: 0.58 * M,
    bevelSegments: 8,
    curveSegments: 48,
  });
  rawGrip.translate(0, 0, -2.35 * M);
  const gripGeo = deformEasyGripGeometry(rawGrip);
  rawGrip.dispose();

  return { outerGeo, gripGeo };
}

/** Helical internal bottle threads sweeping cleanly inside the underside wide-mouth bore. */
function createInternalThreadsGeometry(): THREE.BufferGeometry {
  const turns = 3.1;
  const steps = 160;
  const rInner = 28.6 * SPOUT_MM;
  const yStart = 3.8 * SPOUT_MM;
  const yEnd = 16.4 * SPOUT_MM;

  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * turns * Math.PI * 2;
    const y = yStart + t * (yEnd - yStart);
    const lead = Math.min(1, t * 14, (1 - t) * 14);
    const r = rInner + (1 - lead) * 0.72 * SPOUT_MM;
    pts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, steps, 0.82 * SPOUT_MM, 8, false);
}

/**
 * Constructs the standalone, millimeter-accurate 3D Lizzard Spout Lid (`Ø 68.0 mm`)
 * calibrated directly to all 6 uploaded macro photographs (`image_8fcfb2c9.png`, `image_e8e7ec5e.png`,
 * `image_56aca14a.png`, `image_ac6c4314.png`, `image_1b705109.png`, `image_094c46ac.png`).
 */
export function createStandaloneSpoutLid(
  lizzardTextures: LizzardTextureBundle,
  flowTextures: FlowLidTextureBundle,
  initialColor: SpoutLidColorSpec = SPOUT_LID_COLORS[0],
  initialVariant: SpoutHandleVariant = 'easy-grip'
): SpoutLidRig {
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
  // 1. CALIBRATED SILKY INJECTION-MOLDED PBR MATERIALS
  // =========================================================================
  const bodyMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialColor.hex),
      roughness: Math.max(0.38, initialColor.roughness - 0.04),
      metalness: 0.03,
      normalMap: flowTextures.moldGrainNormal,
      normalScale: new THREE.Vector2(0.07, 0.07),
      roughnessMap: flowTextures.moldGrainRoughness,
      clearcoat: 0.10,
      clearcoatRoughness: 0.42,
      envMapIntensity: 1.0,
    })
  );

  // (Removable embossed Lizzard Silicone Band now uses its own dedicated food-grade silicone rig!)

  // Subtle recessed top cap dish logo material (`image_56aca14a.png` mint top view!)
  const topCapLogoMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialColor.hex),
      roughness: Math.max(0.36, initialColor.roughness - 0.06),
      metalness: 0.03,
      normalMap: flowTextures.capDeckLogoNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      aoMap: flowTextures.capDeckLogoAo,
      aoMapIntensity: 0.55,
      clearcoat: 0.10,
      clearcoatRoughness: 0.42,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      envMapIntensity: 1.0,
    })
  );

  // Smooth satin interior drinking spout lip
  const satinSpoutMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialColor.hex),
      roughness: Math.max(0.28, initialColor.roughness - 0.18),
      metalness: 0.03,
      clearcoat: 0.16,
      clearcoatRoughness: 0.30,
      envMapIntensity: 1.05,
    })
  );

  const cavityDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#090a0d'),
      roughness: 0.88,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
  );

  // Machined 304 stainless steel cylindrical hinge pin (`image_8fcfb2c9.png` gleaming silver dot!)
  const steelPinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#d8dde3'),
      metalness: 0.96,
      roughness: 0.18,
      envMapIntensity: 1.4,
    })
  );

  // Translucent milky-white food-grade silicone O-ring sealing gaskets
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

  // Soft-touch velvety TPE rubber overmold material for the Easy Grip handle cushion
  const softGripMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialColor.gripHex),
      roughness: 0.72,
      metalness: 0.0,
      normalMap: flowTextures.moldGrainNormal,
      normalScale: new THREE.Vector2(0.05, 0.05),
      sheen: 0.28,
      sheenRoughness: 0.68,
      clearcoat: 0.03,
      clearcoatRoughness: 0.78,
      envMapIntensity: 0.88,
    })
  );

  // =========================================================================
  // 2. ROOT & KEY CAD DIMENSIONS (Measured directly from 6 macro photos!)
  // =========================================================================
  const root = new THREE.Group();
  root.name = 'LizzardSpoutLidRoot';

  const LID_R = 34.0 * SPOUT_MM; // Ø 68.0 mm
  const LID_DECK_Y = 23.8 * SPOUT_MM; // Flat wide lid top deck
  const SPOUT_X = 6.8 * SPOUT_MM; // Spout centered +6.8 mm forward of lid center
  const HINGE_X = -31.0 * SPOUT_MM; // Stainless hinge pin sits flush at left lid perimeter
  const HINGE_Y = LID_DECK_Y + 3.2 * SPOUT_MM; // 27.0 mm

  const baseGroup = new THREE.Group();
  baseGroup.name = 'SpoutLidBase';
  root.add(baseGroup);

  // =========================================================================
  // 3. WIDE-MOUTH LID BASE WITH REAL MACHINED RECESSED SILICONE BAND GROOVE
  // =========================================================================
  // Unified watertight molded Spout Lid base (`y = 0 .. 23.8 mm`) featuring the REAL recessed
  // cylindrical divot/groove (`y = 7.0 .. 17.8 mm`, radius inset from `34.0 mm` -> `32.15 mm`)
  // that the stretchable Lizzard Silicone Band slips cleanly into!
  const baseBodyProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.001, 21.4 * SPOUT_MM), // solid underside ceiling
    new THREE.Vector2(26.6 * SPOUT_MM, 21.4 * SPOUT_MM),
    new THREE.Vector2(26.9 * SPOUT_MM, 21.9 * SPOUT_MM), // upper O-ring seat groove
    new THREE.Vector2(29.8 * SPOUT_MM, 21.9 * SPOUT_MM),
    new THREE.Vector2(29.8 * SPOUT_MM, 19.2 * SPOUT_MM),
    new THREE.Vector2(28.8 * SPOUT_MM, 18.8 * SPOUT_MM),
    new THREE.Vector2(28.8 * SPOUT_MM, 0.8 * SPOUT_MM),
    new THREE.Vector2(29.3 * SPOUT_MM, 0.0),
    new THREE.Vector2(32.1 * SPOUT_MM, 0.0), // bottom flat seating lip
    new THREE.Vector2(32.7 * SPOUT_MM, 0.8 * SPOUT_MM),
    new THREE.Vector2(33.1 * SPOUT_MM, 3.2 * SPOUT_MM),
    new THREE.Vector2(33.95 * SPOUT_MM, 4.4 * SPOUT_MM), // lower retaining shoulder below band groove
    new THREE.Vector2(LID_R, 6.2 * SPOUT_MM),
    // Smoothly filleted LOWER RETAINING LIP stepping inward into the recessed Silicone Band groove!
    new THREE.Vector2(33.85 * SPOUT_MM, 6.65 * SPOUT_MM),
    new THREE.Vector2(33.25 * SPOUT_MM, 6.95 * SPOUT_MM),
    new THREE.Vector2(32.35 * SPOUT_MM, 7.12 * SPOUT_MM),
    new THREE.Vector2(32.15 * SPOUT_MM, 7.45 * SPOUT_MM), // recessed groove floor (`r = 32.15 mm`)
    new THREE.Vector2(32.15 * SPOUT_MM, 17.35 * SPOUT_MM),
    // Smoothly filleted UPPER RETAINING LIP stepping back out to full `Ø 68.0 mm` crown brow!
    new THREE.Vector2(32.35 * SPOUT_MM, 17.68 * SPOUT_MM),
    new THREE.Vector2(33.25 * SPOUT_MM, 17.85 * SPOUT_MM),
    new THREE.Vector2(33.85 * SPOUT_MM, 18.12 * SPOUT_MM),
    new THREE.Vector2(LID_R, 18.55 * SPOUT_MM),
    new THREE.Vector2(LID_R, 19.35 * SPOUT_MM), // crisp upper brow directly above band groove
    new THREE.Vector2(33.6 * SPOUT_MM, 20.8 * SPOUT_MM),
    new THREE.Vector2(32.5 * SPOUT_MM, 22.3 * SPOUT_MM),
    new THREE.Vector2(30.4 * SPOUT_MM, 23.4 * SPOUT_MM),
    new THREE.Vector2(27.5 * SPOUT_MM, LID_DECK_Y),
    new THREE.Vector2(0.001, LID_DECK_Y),
  ];
  const baseBodyMesh = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(baseBodyProfile, 144)),
    bodyMat
  );
  baseBodyMesh.castShadow = true;
  baseBodyMesh.receiveShadow = true;
  baseGroup.add(baseBodyMesh);

  // Removable, Stretchable, Interchangeable 3D Lizzard Silicone Band seated cleanly inside the groove (`y = 7.1 .. 17.7 mm`)!
  const matchedInitialBand: SiliconeBandColorSpec =
    SILICONE_BAND_COLORS.find((b) => b.hex.toLowerCase() === initialColor.hex.toLowerCase()) ??
    SILICONE_BAND_COLORS.find((b) => b.id === 'obsidian-black') ??
    SILICONE_BAND_COLORS[0];

  const siliconeBandRig = createLizzardSiliconeBandRig(lizzardTextures, matchedInitialBand, {
    innerRadiusMm: 32.15,
    outerRadiusMm: 34.30,
    heightMm: 10.6,
  });
  siliconeBandRig.root.position.y = 12.4 * SPOUT_MM;
  baseGroup.add(siliconeBandRig.root);

  // Helical internal wide-mouth bottle threads
  const threadsMesh = new THREE.Mesh(
    trackGeo(createInternalThreadsGeometry()),
    bodyMat
  );
  threadsMesh.receiveShadow = true;
  baseGroup.add(threadsMesh);

  // Translucent silicone wide-mouth sealing O-ring gasket (separates smoothly in Exploded view!)
  const baseORingGroup = new THREE.Group();
  const baseORingMesh = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(28.3 * SPOUT_MM, 1.45 * SPOUT_MM, 20, 72)),
    siliconeMat
  );
  baseORingMesh.rotation.x = Math.PI * 0.5;
  baseORingMesh.position.y = 20.4 * SPOUT_MM;
  baseORingGroup.add(baseORingMesh);
  baseGroup.add(baseORingGroup);

  // =========================================================================
  // 4. OPEN DRINKING SPOUT NECK (`image_094c46ac.png` — smooth satin exterior + stepped inner bore!)
  // =========================================================================
  const spoutProfile: THREE.Vector2[] = [
    new THREE.Vector2(14.8 * SPOUT_MM, LID_DECK_Y - 0.2 * SPOUT_MM),
    new THREE.Vector2(13.0 * SPOUT_MM, LID_DECK_Y + 1.2 * SPOUT_MM), // organic flared cove base
    new THREE.Vector2(11.8 * SPOUT_MM, LID_DECK_Y + 3.4 * SPOUT_MM),
    new THREE.Vector2(11.4 * SPOUT_MM, LID_DECK_Y + 17.6 * SPOUT_MM),
    // Smooth rounded lip rim & subtle inner seating step visible in `image_094c46ac.png`
    new THREE.Vector2(10.8 * SPOUT_MM, LID_DECK_Y + 18.8 * SPOUT_MM),
    new THREE.Vector2(9.6 * SPOUT_MM, LID_DECK_Y + 18.8 * SPOUT_MM),
    new THREE.Vector2(9.1 * SPOUT_MM, LID_DECK_Y + 17.9 * SPOUT_MM),
    new THREE.Vector2(9.1 * SPOUT_MM, LID_DECK_Y + 15.8 * SPOUT_MM),
    new THREE.Vector2(8.5 * SPOUT_MM, LID_DECK_Y + 15.2 * SPOUT_MM),
    new THREE.Vector2(8.5 * SPOUT_MM, LID_DECK_Y - 2.0 * SPOUT_MM),
  ];
  const spoutMesh = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(spoutProfile, 72)),
    satinSpoutMat
  );
  spoutMesh.position.x = SPOUT_X;
  spoutMesh.castShadow = true;
  spoutMesh.receiveShadow = true;
  baseGroup.add(spoutMesh);

  // Dark deep throat cap at bottom of spout bore so peering down into open spout looks solid & deep
  const spoutThroatMesh = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(8.6 * SPOUT_MM, 40)),
    cavityDarkMat
  );
  spoutThroatMesh.rotation.x = -Math.PI * 0.5;
  spoutThroatMesh.position.set(SPOUT_X, LID_DECK_Y + 0.6 * SPOUT_MM, 0);
  baseGroup.add(spoutThroatMesh);

  // =========================================================================
  // 5. FIVE-KNUCKLE INTERLOCKING HINGE: CENTER BASE BARREL + STAINLESS STEEL PIN
  // =========================================================================
  // Center wide hinge barrel anchored solidly onto Wide Lid Base (`width = 10.6 mm`, between handle inner lugs!)
  const barrelShape = new THREE.Shape();
  barrelShape.absarc(HINGE_X, HINGE_Y, 3.9 * SPOUT_MM, -Math.PI * 0.2, Math.PI * 1.25, false);
  barrelShape.lineTo(HINGE_X - 1.6 * SPOUT_MM, LID_DECK_Y - 1.4 * SPOUT_MM);
  barrelShape.lineTo(HINGE_X + 5.8 * SPOUT_MM, LID_DECK_Y - 1.4 * SPOUT_MM);
  barrelShape.closePath();

  const barrelHole = new THREE.Path();
  barrelHole.absarc(HINGE_X, HINGE_Y, 1.3 * SPOUT_MM, 0, Math.PI * 2, true);
  barrelShape.holes.push(barrelHole);

  const barrelGeo = trackGeo(
    new THREE.ExtrudeGeometry(barrelShape, {
      depth: 10.4 * SPOUT_MM,
      bevelEnabled: true,
      bevelThickness: 0.42 * SPOUT_MM,
      bevelSize: 0.34 * SPOUT_MM,
      bevelSegments: 8,
      curveSegments: 40,
    })
  );
  barrelGeo.translate(0, 0, -5.2 * SPOUT_MM);
  const barrelMesh = new THREE.Mesh(barrelGeo, bodyMat);
  barrelMesh.castShadow = true;
  barrelMesh.receiveShadow = true;
  baseGroup.add(barrelMesh);

  // Bright machined 304 stainless steel pivot axle pin spanning all 5 knuckles (`width = 25.4 mm`)
  const pinGeo = trackGeo(new THREE.CylinderGeometry(1.18 * SPOUT_MM, 1.18 * SPOUT_MM, 25.4 * SPOUT_MM, 24));
  pinGeo.rotateX(Math.PI * 0.5);
  const pinMesh = new THREE.Mesh(pinGeo, steelPinMat);
  pinMesh.position.set(HINGE_X, HINGE_Y, 0);
  pinMesh.castShadow = true;
  baseGroup.add(pinMesh);

  // =========================================================================
  // 6. ARTICULATED CARRY HANDLE (EASY GRIP TWO-SHOT TPE + CLASSIC VARIANT)
  // =========================================================================
  const handlePivotGroup = new THREE.Group();
  handlePivotGroup.name = 'SpoutCarryHandlePivot';
  handlePivotGroup.position.set(HINGE_X, HINGE_Y, 0);
  root.add(handlePivotGroup);

  // Variant A: Classic slim dual-window 36°-bent handle
  const classicHandleGroup = new THREE.Group();
  classicHandleGroup.name = 'SpoutHandleClassic';
  const classicHandleMesh = new THREE.Mesh(
    trackGeo(createExactSpoutHandleGeometry()),
    bodyMat
  );
  classicHandleMesh.castShadow = true;
  classicHandleMesh.receiveShadow = true;
  classicHandleGroup.add(classicHandleMesh);
  handlePivotGroup.add(classicHandleGroup);

  // Variant B: Easy Grip wide ergonomic two-shot overmolded TPE cushion handle
  const easyGripHandleGroup = new THREE.Group();
  easyGripHandleGroup.name = 'SpoutHandleEasyGrip';
  const { outerGeo: easyOuterGeo, gripGeo: easyGripGeo } = createExactEasyGripHandleGeometries();
  const easyOuterMesh = new THREE.Mesh(trackGeo(easyOuterGeo), bodyMat);
  easyOuterMesh.castShadow = true;
  easyOuterMesh.receiveShadow = true;
  easyGripHandleGroup.add(easyOuterMesh);

  const easyGripLinerMesh = new THREE.Mesh(trackGeo(easyGripGeo), softGripMat);
  easyGripLinerMesh.castShadow = true;
  easyGripLinerMesh.receiveShadow = true;
  easyGripHandleGroup.add(easyGripLinerMesh);
  handlePivotGroup.add(easyGripHandleGroup);

  // Inner twin handle hinge knuckles seamlessly joining the twin neck struts onto the stainless pin (`z = ±7.45 mm`)
  const hLugGeo = trackGeo(new THREE.CylinderGeometry(3.4 * SPOUT_MM, 3.4 * SPOUT_MM, 3.3 * SPOUT_MM, 28));
  hLugGeo.rotateX(Math.PI * 0.5);
  for (const sz of [-7.45, 7.45]) {
    const lug = new THREE.Mesh(hLugGeo, bodyMat);
    lug.position.set(-0.2 * SPOUT_MM, 0.2 * SPOUT_MM, sz * SPOUT_MM);
    lug.castShadow = true;
    lug.receiveShadow = true;
    handlePivotGroup.add(lug);
  }

  // =========================================================================
  // 7. HINGED TETHERED CAP ARM + RETAINING COLLAR + 6-FLUTED TWIST CAP (OUTER EARS #1 & #5!)
  // =========================================================================
  const tetherCapPivot = new THREE.Group();
  tetherCapPivot.name = 'TetheredCapPivot';
  tetherCapPivot.position.set(HINGE_X, HINGE_Y, 0);
  root.add(tetherCapPivot);

  const dxSpout = SPOUT_X - HINGE_X; // 37.8 mm from hinge pin to spout axis
  const deckRelY = LID_DECK_Y - HINGE_Y; // -3.2 mm

  // 7A. Flush Tapered Trapezoidal Tether Plate with Rounded-Rectangle Cutout Window (`image_56aca14a.png`)
  const armShape = new THREE.Shape();
  armShape.moveTo(0.4 * SPOUT_MM, 12.2 * SPOUT_MM);
  armShape.lineTo(dxSpout - 5.2 * SPOUT_MM, 17.6 * SPOUT_MM);
  armShape.absarc(dxSpout, 0, 18.0 * SPOUT_MM, Math.PI * 0.60, -Math.PI * 0.60, true);
  armShape.lineTo(0.4 * SPOUT_MM, -12.2 * SPOUT_MM);
  armShape.closePath();

  // Signature rounded-trapezoid cutout window immediately behind hinge (`image_56aca14a.png` & `image_094c46ac.png`)
  const armWin = new THREE.Path();
  const ax0 = 4.8 * SPOUT_MM,
    ax1 = 15.8 * SPOUT_MM,
    ahw = 7.4 * SPOUT_MM,
    ar = 2.2 * SPOUT_MM;
  armWin.moveTo(ax0 + ar, -ahw);
  armWin.lineTo(ax1 - ar, -ahw);
  armWin.quadraticCurveTo(ax1, -ahw, ax1, -ahw + ar);
  armWin.lineTo(ax1, ahw - ar);
  armWin.quadraticCurveTo(ax1, ahw, ax1 - ar, ahw);
  armWin.lineTo(ax0 + ar, ahw);
  armWin.quadraticCurveTo(ax0, ahw, ax0, ahw - ar);
  armWin.lineTo(ax0, -ahw + ar);
  armWin.quadraticCurveTo(ax0, -ahw, ax0 + ar, -ahw);
  armWin.closePath();
  armShape.holes.push(armWin);

  // Circular through-bore under the retaining collar (CCW hole to oppose CW armShape so bore wall normals face inward!)
  const collarHole = new THREE.Path();
  collarHole.absarc(dxSpout, 0, 13.6 * SPOUT_MM, 0, Math.PI * 2, false);
  armShape.holes.push(collarHole);

  const armGeo = trackGeo(
    new THREE.ExtrudeGeometry(armShape, {
      depth: 2.3 * SPOUT_MM,
      bevelEnabled: true,
      bevelThickness: 0.58 * SPOUT_MM,
      bevelSize: 0.46 * SPOUT_MM,
      bevelSegments: 8,
      curveSegments: 48,
    })
  );
  armGeo.rotateX(-Math.PI * 0.5);
  const armMesh = new THREE.Mesh(armGeo, bodyMat);
  armMesh.position.y = deckRelY + 0.65 * SPOUT_MM;
  armMesh.castShadow = true;
  armMesh.receiveShadow = true;
  tetherCapPivot.add(armMesh);

  // 7B. Spout Retaining Collar Ring (`OD 36.0 mm, height 7.4 mm`, softly filleted molded edges!)
  const collarProfile: THREE.Vector2[] = [
    new THREE.Vector2(13.6 * SPOUT_MM, deckRelY + 0.2 * SPOUT_MM),
    new THREE.Vector2(18.0 * SPOUT_MM, deckRelY + 0.2 * SPOUT_MM),
    new THREE.Vector2(18.0 * SPOUT_MM, deckRelY + 6.5 * SPOUT_MM),
    new THREE.Vector2(17.85 * SPOUT_MM, deckRelY + 7.05 * SPOUT_MM),
    new THREE.Vector2(17.45 * SPOUT_MM, deckRelY + 7.42 * SPOUT_MM),
    new THREE.Vector2(16.95 * SPOUT_MM, deckRelY + 7.52 * SPOUT_MM),
    new THREE.Vector2(16.25 * SPOUT_MM, deckRelY + 7.52 * SPOUT_MM),
    new THREE.Vector2(15.75 * SPOUT_MM, deckRelY + 7.22 * SPOUT_MM),
    new THREE.Vector2(15.5 * SPOUT_MM, deckRelY + 6.65 * SPOUT_MM),
    new THREE.Vector2(15.5 * SPOUT_MM, deckRelY + 1.8 * SPOUT_MM),
    new THREE.Vector2(13.6 * SPOUT_MM, deckRelY + 1.8 * SPOUT_MM),
  ];
  const collarMesh = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(collarProfile, 96)),
    bodyMat
  );
  collarMesh.position.x = dxSpout;
  collarMesh.castShadow = true;
  collarMesh.receiveShadow = true;
  tetherCapPivot.add(collarMesh);

  // 7C. Twin Outer Clevis Hinge Ears (`z = ±11.2 mm`, straddling handle lugs & exposing gleaming stainless pin!)
  const earShape = new THREE.Shape();
  earShape.absarc(0, 0, 3.85 * SPOUT_MM, Math.PI * 0.12, Math.PI * 1.48, false);
  earShape.lineTo(5.8 * SPOUT_MM, deckRelY + 0.3 * SPOUT_MM);
  earShape.lineTo(5.8 * SPOUT_MM, deckRelY + 3.4 * SPOUT_MM);
  earShape.closePath();

  const earHole = new THREE.Path();
  earHole.absarc(0, 0, 1.35 * SPOUT_MM, 0, Math.PI * 2, true);
  earShape.holes.push(earHole);

  const earGeo = trackGeo(
    new THREE.ExtrudeGeometry(earShape, {
      depth: 2.9 * SPOUT_MM,
      bevelEnabled: true,
      bevelThickness: 0.44 * SPOUT_MM,
      bevelSize: 0.36 * SPOUT_MM,
      bevelSegments: 8,
      curveSegments: 40,
    })
  );
  earGeo.translate(0, 0, -1.45 * SPOUT_MM);

  for (const sz of [-11.15, 11.15]) {
    const ear = new THREE.Mesh(earGeo, bodyMat);
    ear.position.z = sz * SPOUT_MM;
    ear.castShadow = true;
    ear.receiveShadow = true;
    tetherCapPivot.add(ear);
  }

  // 7D. 6-Fluted Spout Twist Cap + Solid Threaded Inner Liner + Silicone Spout Seal Ring (`image_094c46ac.png`!)
  const capRestY = deckRelY + 7.2 * SPOUT_MM;
  const twistCapSpinGroup = new THREE.Group();
  twistCapSpinGroup.name = 'SpoutTwistCapSpin';
  twistCapSpinGroup.position.set(dxSpout, capRestY, 0);
  tetherCapPivot.add(twistCapSpinGroup);

  const flutedCapMesh = new THREE.Mesh(
    trackGeo(createExactSpoutTwistCapGeometry()),
    bodyMat
  );
  flutedCapMesh.castShadow = true;
  flutedCapMesh.receiveShadow = true;
  twistCapSpinGroup.add(flutedCapMesh);

  // Subtle recessed molded Lizzard crest inside the circular center well on top of the twist cap (`image_56aca14a.png`)
  const topLogoGeo = trackGeo(new THREE.CircleGeometry(9.6 * SPOUT_MM, 48));
  topLogoGeo.rotateX(-Math.PI * 0.5);
  topLogoGeo.setAttribute('uv2', topLogoGeo.attributes.uv);
  const topLogoMesh = new THREE.Mesh(topLogoGeo, topCapLogoMat);
  topLogoMesh.position.y = (16.8 - 1.33) * SPOUT_MM;
  topLogoMesh.rotation.y = Math.PI * 0.5;
  twistCapSpinGroup.add(topLogoMesh);

  // Solid watertight inner threaded liner + inner sealing ring skirt so opened twist cap in `image_094c46ac.png` is 100% solid!
  const capInnerProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.001, 14.0 * SPOUT_MM), // inside ceiling floor
    new THREE.Vector2(11.8 * SPOUT_MM, 14.0 * SPOUT_MM),
    new THREE.Vector2(12.2 * SPOUT_MM, 10.6 * SPOUT_MM),
    new THREE.Vector2(11.6 * SPOUT_MM, 9.2 * SPOUT_MM), // female thread ridge #1
    new THREE.Vector2(12.3 * SPOUT_MM, 7.8 * SPOUT_MM),
    new THREE.Vector2(12.3 * SPOUT_MM, 5.4 * SPOUT_MM),
    new THREE.Vector2(11.6 * SPOUT_MM, 4.0 * SPOUT_MM), // female thread ridge #2
    new THREE.Vector2(12.4 * SPOUT_MM, 2.4 * SPOUT_MM),
    new THREE.Vector2(12.6 * SPOUT_MM, -4.6 * SPOUT_MM), // lower retaining skirt passing cleanly inside collar (`image_094c46ac.png`!)
    new THREE.Vector2(14.5 * SPOUT_MM, -4.6 * SPOUT_MM),
    new THREE.Vector2(14.5 * SPOUT_MM, 0.2 * SPOUT_MM),
    new THREE.Vector2(15.6 * SPOUT_MM, 0.2 * SPOUT_MM),
  ];
  const capInnerMesh = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(capInnerProfile, 64)),
    satinSpoutMat
  );
  capInnerMesh.castShadow = true;
  capInnerMesh.receiveShadow = true;
  twistCapSpinGroup.add(capInnerMesh);

  // Translucent silicone spout sealing gasket ring nestled inside the ceiling of the twist cap
  const capSealMesh = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(10.2 * SPOUT_MM, 0.9 * SPOUT_MM, 16, 48)),
    siliconeMat
  );
  capSealMesh.rotation.x = Math.PI * 0.5;
  capSealMesh.position.y = 13.0 * SPOUT_MM;
  twistCapSpinGroup.add(capSealMesh);

  // =========================================================================
  // 8. ARTICULATION & STATE CONTROLLERS
  // =========================================================================
  let openFactor = 0;
  let explodeFactor = 0;
  let bandSlipFactor = 0;

  const updateTransforms = () => {
    // Two-stage real Spout Lid kinematics:
    // Stage 1 (0..0.34): Twist cap spins counter-clockwise 540° and rises +2.6 mm to its captive collar stop
    const unscrewT = Math.min(1, openFactor / 0.34);
    const unscrewEase = unscrewT * unscrewT * (3 - 2 * unscrewT);
    twistCapSpinGroup.rotation.y = unscrewEase * Math.PI * 3.0;
    twistCapSpinGroup.position.y =
      capRestY + unscrewEase * 2.6 * SPOUT_MM + explodeFactor * 16.0 * SPOUT_MM;

    // Stage 2 (0.24..1.0): Hinged tether arm + retaining collar + twist cap swings smoothly back 132° (`image_094c46ac.png`!)
    const swingT = Math.max(0, Math.min(1, (openFactor - 0.24) / 0.76));
    const swingEase = swingT * swingT * (3 - 2 * swingT);
    tetherCapPivot.rotation.z = THREE.MathUtils.degToRad(swingEase * 132);

    // Explode underside wide-mouth silicone sealing gasket cleanly downward
    baseORingGroup.position.y = -explodeFactor * 14.0 * SPOUT_MM;

    // Stretch & slip the removable Silicone Band off its recessed groove (driven by either Band Slip or Explode!)
    siliconeBandRig.setSlipOffFactor(Math.max(bandSlipFactor, explodeFactor * 0.85));
  };

  const setOpenFactor = (t: number) => {
    openFactor = Math.max(0, Math.min(1, t));
    updateTransforms();
  };

  // 0° = folded cleanly down along flask side; 54° = neck flat horizontal with 36° bent loop (`image_8fcfb2c9.png`!)
  // 165° = folded up over lid
  const setHandleAngleDeg = (deg: number) => {
    const clamped = Math.max(0, Math.min(165, deg));
    const pivotDeg = 54 - clamped;
    handlePivotGroup.rotation.z = THREE.MathUtils.degToRad(pivotDeg);
  };

  const setHandleVariant = (variant: SpoutHandleVariant) => {
    easyGripHandleGroup.visible = variant === 'easy-grip';
    classicHandleGroup.visible = variant === 'classic';
  };

  const setBandSlipFactor = (t: number) => {
    bandSlipFactor = Math.max(0, Math.min(1, t));
    updateTransforms();
  };

  const setExplodeFactor = (t: number) => {
    explodeFactor = Math.max(0, Math.min(1, t));
    updateTransforms();
  };

  const applyColor = (spec: SpoutLidColorSpec) => {
    bodyMat.color.set(spec.hex);
    bodyMat.roughness = spec.roughness;
    topCapLogoMat.color.set(spec.hex);
    topCapLogoMat.roughness = spec.roughness - 0.03;
    satinSpoutMat.color.set(spec.hex);
    satinSpoutMat.roughness = Math.max(0.28, spec.roughness - 0.18);
    softGripMat.color.set(spec.gripHex);
  };

  const applyBandColor = (spec: SiliconeBandColorSpec) => {
    siliconeBandRig.applyColor(spec);
  };

  const setLogoFromImage = (img: HTMLImageElement, maxAnisotropy = 8) => {
    flowTextures.updateCapDeckLogoFromImage(img, maxAnisotropy);
  };

  // Default closed resting studio photo pose
  setHandleVariant(initialVariant);
  setOpenFactor(0);
  setHandleAngleDeg(54);
  setBandSlipFactor(0);
  setExplodeFactor(0);

  return {
    root,
    hitTargets: {
      twistCap: twistCapSpinGroup,
      tetherArm: tetherCapPivot,
      handle: handlePivotGroup,
      siliconeBand: siliconeBandRig.root,
    },
    setOpenFactor,
    setHandleAngleDeg,
    setHandleVariant,
    setBandSlipFactor,
    setExplodeFactor,
    applyColor,
    applyBandColor,
    setLogoFromImage,
    dispose: () => {
      siliconeBandRig.dispose();
      for (const d of disposables) {
        d.dispose();
      }
    },
  };
}
