import * as THREE from 'three';

/**
 * CAD-Accurate Procedural 3D Model of the Absolute Offroad Toyota Land Cruiser
 * Heavy-Duty Suspension Radius Arm (Three.js WebGL).
 *
 * Modeled directly from the 7 real workshop photographs:
 *  - Heavy-duty CNC/forged solid plate steel beam (extruded with smooth 5-segment bevels)
 *    matching the exact silhouette: large front axle eye -> concave upper saddle ->
 *    second axle eye -> stout caster-correction dog-leg belly drop -> gently arched
 *    tapered rear beam -> smaller rear chassis eye.
 *  - 3 true wide heavy-wall cylindrical bushing housing sleeves (LatheGeometry with
 *    chamfered outer rims, hollow machined inner bores, and weld fillet collars).
 *  - Raised 3D oval stadium-pill badge welded on BOTH faces (+Z and -Z) of the rear beam,
 *    carrying a high-resolution procedural stencil-cut bump/normal/AO map reading
 *    "ABSOLUTE OFFROAD" with authentic laser-cut stencil bridge breaks.
 *  - Real PBR MeshPhysicalMaterial industrial powder-coat finishes: smooth glossy
 *    powder coat (any colour live!) and textured satin hammer-finish black.
 */

export interface RadiusArmSharedAssets {
  bodyGeo: THREE.BufferGeometry;
  eye1Geo: THREE.BufferGeometry;
  eye2Geo: THREE.BufferGeometry;
  eye3Geo: THREE.BufferGeometry;
  collar1Geo: THREE.BufferGeometry;
  collar2Geo: THREE.BufferGeometry;
  collar3Geo: THREE.BufferGeometry;
  badgePlateGeo: THREE.BufferGeometry;
  badgeFaceGeo: THREE.BufferGeometry;
  glossBumpMap: THREE.CanvasTexture;
  hammerNormalMap: THREE.CanvasTexture;
  hammerRoughnessMap: THREE.CanvasTexture;
  stencilBumpMap: THREE.CanvasTexture;
  stencilAoMap: THREE.CanvasTexture;
}

export interface RadiusArmAssembly {
  root: THREE.Group;
  bodyMaterial: THREE.MeshPhysicalMaterial;
  badgeFaceMaterial: THREE.MeshPhysicalMaterial;
  boreMaterial: THREE.MeshPhysicalMaterial;
  currentColourHex: string;
  currentTextured: boolean;
}

// ── Exact Normalized Mechanical Coordinates (Total Arm Length ≈ 4.70 units) ─

const EYE1 = { x: -1.96, y: 0.27, outerR: 0.365, innerR: 0.242, width: 0.42 };
const EYE2 = { x: -0.94, y: 0.16, outerR: 0.312, innerR: 0.202, width: 0.40 };
const EYE3 = { x: 2.14, y: 0.02, outerR: 0.228, innerR: 0.136, width: 0.35 };

const BEAM_DEPTH = 0.20;
const BEAM_BEVEL = 0.028;

// Badge placement along the gently arched rear beam
const BADGE_X = 0.66;
const BADGE_Y = 0.088;
const BADGE_ANGLE = 0.075; // subtle upward arch match (~4.3 deg)
const BADGE_LEN = 1.24;
const BADGE_H = 0.175;
const BADGE_THICK = 0.022;

/**
 * Builds a LatheGeometry hollow thick-walled cylindrical steel bushing sleeve
 * with smooth outer chamfers and beveled inner bore rims, oriented along Z.
 */
function buildHollowBushingSleeveGeo(
  innerR: number,
  outerR: number,
  width: number,
  radialSegments = 56
): THREE.BufferGeometry {
  const halfW = width * 0.5;
  const chO = 0.024; // outer rim chamfer
  const chI = 0.018; // inner bore chamfer

  // Lathe profile in (radius = X, height = Y), rotated so Y axis becomes Z axis
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(innerR + chI, -halfW),
    new THREE.Vector2(outerR - chO, -halfW),
    new THREE.Vector2(outerR, -halfW + chO),
    new THREE.Vector2(outerR, halfW - chO),
    new THREE.Vector2(outerR - chO, halfW),
    new THREE.Vector2(innerR + chI, halfW),
    new THREE.Vector2(innerR, halfW - chI),
    new THREE.Vector2(innerR, -halfW + chI),
    new THREE.Vector2(innerR + chI, -halfW),
  ];

  const geo = new THREE.LatheGeometry(pts, radialSegments);
  geo.rotateX(Math.PI * 0.5);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds subtle twin weld-fillet transition collars where each wide cylindrical
 * bushing sleeve emerges from the front & back faces of the solid steel beam.
 */
function buildWeldCollarPairGeo(
  outerR: number,
  beamHalfZ: number,
  radialSegments = 44
): THREE.BufferGeometry {
  const filletR = outerR + 0.045;
  const startZ = beamHalfZ - 0.015;
  const endZ = beamHalfZ + 0.048;

  const pts: THREE.Vector2[] = [
    new THREE.Vector2(outerR - 0.006, startZ),
    new THREE.Vector2(filletR, startZ),
    new THREE.Vector2(outerR + 0.024, startZ + 0.024),
    new THREE.Vector2(outerR + 0.004, endZ),
    new THREE.Vector2(outerR - 0.006, endZ),
  ];

  const front = new THREE.LatheGeometry(pts, radialSegments);
  front.rotateX(Math.PI * 0.5);

  // Mirror for back face by flipping Z positions
  const backPts = pts.map((p) => new THREE.Vector2(p.x, -p.y)).reverse();
  const back = new THREE.LatheGeometry(backPts, radialSegments);
  back.rotateX(Math.PI * 0.5);

  // Merge both collar halves into one lightweight BufferGeometry
  return mergeSimpleGeos([front, back]);
}

function mergeSimpleGeos(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const nonIndexed = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  let totalVerts = 0;
  for (const g of nonIndexed) {
    totalVerts += g.attributes.position.count;
  }

  const pos = new Float32Array(totalVerts * 3);
  const norm = new Float32Array(totalVerts * 3);
  const uv = new Float32Array(totalVerts * 2);

  let offset = 0;
  for (const g of nonIndexed) {
    const pAttr = g.attributes.position;
    const nAttr = g.attributes.normal;
    const uAttr = g.attributes.uv;
    pos.set(pAttr.array as Float32Array, offset * 3);
    if (nAttr) norm.set(nAttr.array as Float32Array, offset * 3);
    if (uAttr) uv.set(uAttr.array as Float32Array, offset * 2);
    offset += pAttr.count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  merged.computeVertexNormals();
  return merged;
}

/**
 * Builds the main extruded & chamfered solid steel Toyota Land Cruiser radius arm plate
 * with exact concave front saddle, dog-leg caster belly bend, sweeping arched rear beam,
 * and 3 circular through-holes matching the hollow bushing bores.
 */
function buildRadiusArmBeamGeo(): THREE.BufferGeometry {
  const s = new THREE.Shape();

  // Start at top-left crest of Eye 1 boss and trace clockwise around the entire silhouette
  s.moveTo(-2.12, 0.56);
  // Top-right curve around Eye 1 descending into the concave front axle saddle
  s.bezierCurveTo(-1.82, 0.62, -1.66, 0.44, -1.62, 0.16);
  // Sculpted concave U-saddle between Eye 1 and Eye 2
  s.bezierCurveTo(-1.56, 0.01, -1.32, 0.01, -1.25, 0.15);
  // Rise smoothly up and over Eye 2 boss
  s.bezierCurveTo(-1.19, 0.41, -0.70, 0.44, -0.64, 0.16);
  // Concave rear shoulder fillet behind Eye 2
  s.bezierCurveTo(-0.59, -0.02, -0.45, -0.06, -0.22, 0.02);
  // Long, sleek gently arched upper spine of the rear beam (bearing the badge below)
  s.bezierCurveTo(0.28, 0.21, 0.92, 0.29, 1.56, 0.20);
  // Taper smoothly into the top neck of Eye 3
  s.bezierCurveTo(1.82, 0.16, 1.94, 0.15, 2.02, 0.20);
  // Wrap around Eye 3 rear chassis ring
  s.bezierCurveTo(2.26, 0.27, 2.38, 0.14, 2.36, -0.02);
  s.bezierCurveTo(2.35, -0.17, 2.18, -0.23, 1.98, -0.14);
  // Lower tapered neck under Eye 3 running back along the arched beam underside
  s.bezierCurveTo(1.76, -0.08, 1.38, -0.03, 0.96, -0.04);
  // Sweeping transition down into the stout caster-correction dog-leg belly
  s.bezierCurveTo(0.42, -0.06, -0.02, -0.22, -0.42, -0.39);
  // Lowest rounded belly apex directly beneath Eye 2 & saddle
  s.bezierCurveTo(-0.62, -0.47, -0.86, -0.46, -1.16, -0.39);
  // Sweeping forward belly under Eye 1
  s.bezierCurveTo(-1.52, -0.31, -1.78, -0.24, -1.96, -0.08);
  // Outer left wrap of Eye 1 back up to top crest
  s.bezierCurveTo(-2.22, -0.05, -2.36, 0.14, -2.32, 0.34);
  s.bezierCurveTo(-2.29, 0.48, -2.21, 0.54, -2.12, 0.56);

  // Punch 3 true circular holes matching the inner bores of the 3 bushing sleeves
  // (slightly larger than innerR so the machined cylindrical sleeves line the entire bore cleanly)
  const addBoreHole = (cx: number, cy: number, r: number) => {
    const hole = new THREE.Path();
    hole.absarc(cx, cy, r, 0, Math.PI * 2, true);
    s.holes.push(hole);
  };
  addBoreHole(EYE1.x, EYE1.y, EYE1.innerR + 0.02);
  addBoreHole(EYE2.x, EYE2.y, EYE2.innerR + 0.02);
  addBoreHole(EYE3.x, EYE3.y, EYE3.innerR + 0.015);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: BEAM_DEPTH,
    steps: 1,
    curveSegments: 36,
    bevelEnabled: true,
    bevelThickness: BEAM_BEVEL,
    bevelSize: BEAM_BEVEL * 0.9,
    bevelSegments: 5,
  });

  // Center beam symmetrically around z = 0
  geo.translate(0, 0, -BEAM_DEPTH * 0.5);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the raised 3D oval stadium-pill badge welded onto the beam side,
 * plus a UV-mapped front face plane for crisp recessed stencil-cut "ABSOLUTE OFFROAD" lettering.
 */
function buildStadiumBadgeGeos(): {
  plateGeo: THREE.BufferGeometry;
  faceGeo: THREE.BufferGeometry;
} {
  const halfL = BADGE_LEN * 0.5;
  const r = BADGE_H * 0.5;
  const straightHalf = halfL - r;

  const shape = new THREE.Shape();
  shape.moveTo(-straightHalf, -r);
  shape.lineTo(straightHalf, -r);
  shape.absarc(straightHalf, 0, r, -Math.PI * 0.5, Math.PI * 0.5, false);
  shape.lineTo(-straightHalf, r);
  shape.absarc(-straightHalf, 0, r, Math.PI * 0.5, Math.PI * 1.5, false);

  const plateGeo = new THREE.ExtrudeGeometry(shape, {
    depth: BADGE_THICK,
    steps: 1,
    curveSegments: 24,
    bevelEnabled: true,
    bevelThickness: 0.009,
    bevelSize: 0.009,
    bevelSegments: 4,
  });
  plateGeo.computeVertexNormals();

  // Front face stadium shape with normalized [0..1] UVs for the high-res stencil texture
  const faceGeo = new THREE.ShapeGeometry(shape, 24);
  const posAttr = faceGeo.attributes.position;
  const uvArr = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    uvArr[i * 2] = (x + halfL) / BADGE_LEN;
    uvArr[i * 2 + 1] = (y + r) / BADGE_H;
  }
  faceGeo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  faceGeo.computeVertexNormals();

  return { plateGeo, faceGeo };
}

// ── Procedural Surface Textures (Powder Coat + Hammer Ripple + Stencil Badge) ─

function buildPowderCoatGlossBumpMap(maxAniso: number): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;

  // Smooth industrial powder-coat subtle micro orange-peel undulation
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      const v = (y / size) * Math.PI * 2;
      const n =
        Math.sin(u * 14 + Math.cos(v * 12) * 1.4) * 0.35 +
        Math.cos(v * 16 + Math.sin(u * 15) * 1.2) * 0.35 +
        Math.sin((u + v) * 24) * 0.2 +
        (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453 % 1) * 0.12;
      const val = Math.max(0, Math.min(255, Math.round(128 + n * 24)));
      const i = (y * size + x) * 4;
      d[i] = val;
      d[i + 1] = val;
      d[i + 2] = val;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = Math.min(8, maxAniso);
  tex.needsUpdate = true;
  return tex;
}

function buildHammerFinishMaps(maxAniso: number): {
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 256;
  const heightField = new Float32Array(size * size);

  // Deterministic hammered ripple cells matching the real textured satin black arm!
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      const v = (y / size) * Math.PI * 2;
      const ripple =
        Math.sin(u * 26 + Math.sin(v * 22) * 1.8) * 0.35 +
        Math.cos(v * 28 + Math.cos(u * 24) * 1.8) * 0.35 +
        Math.sin((u - v) * 38) * 0.18 +
        Math.cos((u + v) * 46) * 0.12;
      heightField[y * size + x] = ripple;
    }
  }

  // Convert heightField -> tangent-space Normal Map + subtle Roughness Map
  const nCanvas = document.createElement('canvas');
  nCanvas.width = size;
  nCanvas.height = size;
  const nCtx = nCanvas.getContext('2d')!;
  const nImg = nCtx.createImageData(size, size);

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);

  const strength = 2.6;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (heightField[y * size + xp] - heightField[y * size + xm]) * strength;
      const dy = (heightField[yp * size + x] - heightField[ym * size + x]) * strength;
      const dz = 1.0;
      const len = Math.hypot(dx, dy, dz) || 1;
      const i = (y * size + x) * 4;
      nImg.data[i] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      nImg.data[i + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      nImg.data[i + 2] = Math.round(((dz / len) * 0.5 + 0.5) * 255);
      nImg.data[i + 3] = 255;

      const rVal = Math.max(85, Math.min(185, Math.round(132 - heightField[y * size + x] * 34)));
      rImg.data[i] = rVal;
      rImg.data[i + 1] = rVal;
      rImg.data[i + 2] = rVal;
      rImg.data[i + 3] = 255;
    }
  }
  nCtx.putImageData(nImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const normalMap = new THREE.CanvasTexture(nCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(4.5, 4.5);
  normalMap.anisotropy = Math.min(8, maxAniso);

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(4.5, 4.5);
  roughnessMap.anisotropy = Math.min(8, maxAniso);

  return { normalMap, roughnessMap };
}

/**
 * Generates high-resolution Bump & Ambient-Occlusion maps for the raised oval
 * ABSOLUTE OFFROAD stencil-cut badge matching IMG_20260820_101707.jpg.
 */
function buildStencilBadgeMaps(maxAniso: number): {
  bumpMap: THREE.CanvasTexture;
  aoMap: THREE.CanvasTexture;
} {
  const w = 1024;
  const h = 192;

  const drawStencilCanvas = (bgFill: string, textFill: string, blurPx: number): HTMLCanvasElement => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = bgFill;
    ctx.fillRect(0, 0, w, h);

    // Subtle inset perimeter lip groove inside the stadium badge
    ctx.strokeStyle = bgFill === '#FFFFFF' ? '#D6D6D6' : '#E2E2E2';
    ctx.lineWidth = 5;
    const pad = 16;
    const rad = (h - pad * 2) * 0.5;
    ctx.beginPath();
    ctx.roundRect(pad, pad, w - pad * 2, h - pad * 2, rad);
    ctx.stroke();

    // Recessed bold industrial lettering: "ABSOLUTE OFFROAD"
    ctx.save();
    if (blurPx > 0) ctx.filter = `blur(${blurPx}px)`;
    ctx.fillStyle = textFill;
    ctx.font = `900 84px "Inter", "Arial Black", "Impact", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const label = 'ABSOLUTE OFFROAD';
    const chars = Array.from(label);
    const tracking = 5;
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + (chars.length - 1) * tracking;
    let curX = w * 0.5 - totalW * 0.5;

    ctx.textAlign = 'left';
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      const cw = widths[i];
      ctx.fillText(ch, curX, h * 0.52);

      // Authentic CNC laser-cut stencil bridge slits (matching real badge photo!)
      if ('ABORD'.includes(ch)) {
        ctx.fillStyle = bgFill;
        ctx.fillRect(curX + cw * 0.45, h * 0.16, 4.5, h * 0.72);
        ctx.fillStyle = textFill;
      }
      curX += cw + tracking;
    }
    ctx.restore();
    return c;
  };

  // Bump map: bright surface (#F2F2F2), deep recessed dark letters (#181818) with soft edge bevel
  const bumpCanvas = drawStencilCanvas('#F2F2F2', '#161616', 1.6);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = Math.min(16, maxAniso);
  bumpMap.needsUpdate = true;

  // AO / Shadow map (used as colour multiplier via light shading so letters remain razor-legible!)
  const aoCanvas = drawStencilCanvas('#FFFFFF', '#484848', 1.1);
  const aoMap = new THREE.CanvasTexture(aoCanvas);
  aoMap.colorSpace = THREE.SRGBColorSpace;
  aoMap.anisotropy = Math.min(16, maxAniso);
  aoMap.needsUpdate = true;

  return { bumpMap, aoMap };
}

export function createRadiusArmSharedAssets(maxAniso: number): RadiusArmSharedAssets {
  const bodyGeo = buildRadiusArmBeamGeo();
  const eye1Geo = buildHollowBushingSleeveGeo(EYE1.innerR, EYE1.outerR, EYE1.width, 56);
  const eye2Geo = buildHollowBushingSleeveGeo(EYE2.innerR, EYE2.outerR, EYE2.width, 52);
  const eye3Geo = buildHollowBushingSleeveGeo(EYE3.innerR, EYE3.outerR, EYE3.width, 44);

  const beamHalfZ = BEAM_DEPTH * 0.5 + BEAM_BEVEL;
  const collar1Geo = buildWeldCollarPairGeo(EYE1.outerR, beamHalfZ, 44);
  const collar2Geo = buildWeldCollarPairGeo(EYE2.outerR, beamHalfZ, 40);
  const collar3Geo = buildWeldCollarPairGeo(EYE3.outerR, beamHalfZ, 36);

  const { plateGeo: badgePlateGeo, faceGeo: badgeFaceGeo } = buildStadiumBadgeGeos();
  const glossBumpMap = buildPowderCoatGlossBumpMap(maxAniso);
  const { normalMap: hammerNormalMap, roughnessMap: hammerRoughnessMap } =
    buildHammerFinishMaps(maxAniso);
  const { bumpMap: stencilBumpMap, aoMap: stencilAoMap } = buildStencilBadgeMaps(maxAniso);

  return {
    bodyGeo,
    eye1Geo,
    eye2Geo,
    eye3Geo,
    collar1Geo,
    collar2Geo,
    collar3Geo,
    badgePlateGeo,
    badgeFaceGeo,
    glossBumpMap,
    hammerNormalMap,
    hammerRoughnessMap,
    stencilBumpMap,
    stencilAoMap,
  };
}

export function createRadiusArmAssembly(
  shared: RadiusArmSharedAssets,
  initialHex: string,
  texturedHammer = false
): RadiusArmAssembly {
  const root = new THREE.Group();

  const bodyMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialHex),
    metalness: 0.14,
    roughness: 0.23,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12,
    reflectivity: 0.9,
    envMapIntensity: 1.35,
    bumpMap: shared.glossBumpMap,
    bumpScale: 0.0045,
  });

  // Slightly deeper inner-bore finish for authentic shadow depth inside the 3 hollow cylinders
  const boreMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialHex),
    metalness: 0.16,
    roughness: 0.28,
    clearcoat: 0.85,
    clearcoatRoughness: 0.18,
    envMapIntensity: 1.15,
    bumpMap: shared.glossBumpMap,
    bumpScale: 0.004,
  });

  // Raised stadium badge face with recessed stencil-cut ABSOLUTE OFFROAD bump + AO
  const badgeFaceMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialHex),
    map: shared.stencilAoMap,
    bumpMap: shared.stencilBumpMap,
    bumpScale: 0.036,
    metalness: 0.15,
    roughness: 0.24,
    clearcoat: 1.0,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.38,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  // 1) Main extruded & beveled CNC solid steel beam
  const bodyMesh = new THREE.Mesh(shared.bodyGeo, bodyMaterial);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  root.add(bodyMesh);

  // 2) 3 Heavy-wall hollow cylindrical bushing sleeves + weld fillet collars
  const addBushingEye = (
    eyeGeo: THREE.BufferGeometry,
    collarGeo: THREE.BufferGeometry,
    spec: { x: number; y: number }
  ) => {
    const sleeve = new THREE.Mesh(eyeGeo, boreMaterial);
    sleeve.position.set(spec.x, spec.y, 0);
    sleeve.castShadow = true;
    sleeve.receiveShadow = true;
    root.add(sleeve);

    const collar = new THREE.Mesh(collarGeo, bodyMaterial);
    collar.position.set(spec.x, spec.y, 0);
    collar.castShadow = true;
    collar.receiveShadow = true;
    root.add(collar);
  };

  addBushingEye(shared.eye1Geo, shared.collar1Geo, EYE1);
  addBushingEye(shared.eye2Geo, shared.collar2Geo, EYE2);
  addBushingEye(shared.eye3Geo, shared.collar3Geo, EYE3);

  // 3) Raised 3D Oval Stadium-Pill Badge on BOTH faces (+Z and -Z)
  const faceZ = BEAM_DEPTH * 0.5 + BEAM_BEVEL - 0.002;

  const frontBadgeGroup = new THREE.Group();
  frontBadgeGroup.position.set(BADGE_X, BADGE_Y, faceZ);
  frontBadgeGroup.rotation.z = BADGE_ANGLE;
  const frontPlate = new THREE.Mesh(shared.badgePlateGeo, bodyMaterial);
  frontPlate.castShadow = true;
  frontPlate.receiveShadow = true;
  frontBadgeGroup.add(frontPlate);
  const frontFace = new THREE.Mesh(shared.badgeFaceGeo, badgeFaceMaterial);
  frontFace.position.z = BADGE_THICK + 0.0102;
  frontBadgeGroup.add(frontFace);
  root.add(frontBadgeGroup);

  const backBadgeGroup = new THREE.Group();
  backBadgeGroup.position.set(BADGE_X, BADGE_Y, -faceZ);
  backBadgeGroup.rotation.y = Math.PI;
  backBadgeGroup.rotation.z = -BADGE_ANGLE;
  const backPlate = new THREE.Mesh(shared.badgePlateGeo, bodyMaterial);
  backPlate.castShadow = true;
  backPlate.receiveShadow = true;
  backBadgeGroup.add(backPlate);
  const backFace = new THREE.Mesh(shared.badgeFaceGeo, badgeFaceMaterial);
  backFace.position.z = BADGE_THICK + 0.0102;
  backBadgeGroup.add(backFace);
  root.add(backBadgeGroup);

  const assembly: RadiusArmAssembly = {
    root,
    bodyMaterial,
    badgeFaceMaterial,
    boreMaterial,
    currentColourHex: '',
    currentTextured: !texturedHammer,
  };
  applyPowderCoatFinish(assembly, shared, initialHex, texturedHammer);
  return assembly;
}

/**
 * Updates any 3D radius arm's powder-coat colour and finish (Smooth Gloss vs Hammer Satin)
 * instantaneously with zero geometry rebuild!
 */
export function applyPowderCoatFinish(
  assembly: RadiusArmAssembly,
  shared: RadiusArmSharedAssets,
  hex: string,
  texturedHammer: boolean
): void {
  const cleanHex = hex.toLowerCase();
  if (assembly.currentColourHex === cleanHex && assembly.currentTextured === texturedHammer) {
    return;
  }
  assembly.currentColourHex = cleanHex;
  assembly.currentTextured = texturedHammer;

  const col = new THREE.Color(cleanHex);
  assembly.bodyMaterial.color.copy(col);
  assembly.boreMaterial.color.copy(col).multiplyScalar(0.95);
  assembly.badgeFaceMaterial.color.copy(col);

  if (texturedHammer) {
    // Textured satin charcoal hammer-finish ripple powder coat (matching real black arm!)
    assembly.bodyMaterial.metalness = 0.28;
    assembly.bodyMaterial.roughness = 0.44;
    assembly.bodyMaterial.clearcoat = 0.32;
    assembly.bodyMaterial.clearcoatRoughness = 0.36;
    assembly.bodyMaterial.envMapIntensity = 1.55;
    assembly.bodyMaterial.bumpMap = null;
    assembly.bodyMaterial.normalMap = shared.hammerNormalMap;
    assembly.bodyMaterial.normalScale.set(0.62, 0.62);
    assembly.bodyMaterial.roughnessMap = shared.hammerRoughnessMap;

    assembly.boreMaterial.metalness = 0.26;
    assembly.boreMaterial.roughness = 0.46;
    assembly.boreMaterial.clearcoat = 0.28;
    assembly.boreMaterial.normalMap = shared.hammerNormalMap;
    assembly.boreMaterial.normalScale.set(0.5, 0.5);

    assembly.badgeFaceMaterial.metalness = 0.28;
    assembly.badgeFaceMaterial.roughness = 0.42;
    assembly.badgeFaceMaterial.clearcoat = 0.34;
    assembly.badgeFaceMaterial.envMapIntensity = 1.6;
  } else {
    // Smooth high-gloss industrial powder coat (Kawasaki Lime, Candy Red, Cobalt, Orange, Yellow, Any Hex!)
    assembly.bodyMaterial.metalness = 0.14;
    assembly.bodyMaterial.roughness = 0.21;
    assembly.bodyMaterial.clearcoat = 1.0;
    assembly.bodyMaterial.clearcoatRoughness = 0.11;
    assembly.bodyMaterial.envMapIntensity = 1.4;
    assembly.bodyMaterial.normalMap = null;
    assembly.bodyMaterial.roughnessMap = null;
    assembly.bodyMaterial.bumpMap = shared.glossBumpMap;
    assembly.bodyMaterial.bumpScale = 0.0045;

    assembly.boreMaterial.metalness = 0.16;
    assembly.boreMaterial.roughness = 0.25;
    assembly.boreMaterial.clearcoat = 0.9;
    assembly.boreMaterial.normalMap = null;
    assembly.boreMaterial.bumpMap = shared.glossBumpMap;
    assembly.boreMaterial.bumpScale = 0.004;

    assembly.badgeFaceMaterial.metalness = 0.15;
    assembly.badgeFaceMaterial.roughness = 0.22;
    assembly.badgeFaceMaterial.clearcoat = 1.0;
    assembly.badgeFaceMaterial.clearcoatRoughness = 0.12;
    assembly.badgeFaceMaterial.envMapIntensity = 1.42;
  }

  assembly.bodyMaterial.needsUpdate = true;
  assembly.boreMaterial.needsUpdate = true;
  assembly.badgeFaceMaterial.needsUpdate = true;
}

export function disposeRadiusArmSharedAssets(shared: RadiusArmSharedAssets): void {
  shared.bodyGeo.dispose();
  shared.eye1Geo.dispose();
  shared.eye2Geo.dispose();
  shared.eye3Geo.dispose();
  shared.collar1Geo.dispose();
  shared.collar2Geo.dispose();
  shared.collar3Geo.dispose();
  shared.badgePlateGeo.dispose();
  shared.badgeFaceGeo.dispose();
  shared.glossBumpMap.dispose();
  shared.hammerNormalMap.dispose();
  shared.hammerRoughnessMap.dispose();
  shared.stencilBumpMap.dispose();
  shared.stencilAoMap.dispose();
}
