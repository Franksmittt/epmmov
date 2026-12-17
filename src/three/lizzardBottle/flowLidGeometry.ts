import * as THREE from 'three';
import { FlowLidTextureBundle } from './flowLidTextures';

/** 1 Three.js unit = 10 mm -> write every CAD dimension directly in real millimeters. */
export const MM = 0.1;

export interface FlowLidRig {
  root: THREE.Group;
  /** Interactive hit proxies for direct clicking on the 3D model */
  hitTargets: {
    actionButton: THREE.Object3D;
    lidCap: THREE.Object3D;
    handle: THREE.Object3D;
  };
  /** 0 = closed & latched, 1 = fully flipped open (168°) */
  setCapOpenFactor: (t: number) => void;
  /** 0 = resting flat rear (-Z), 90 = vertical carry (+Y), 180 = resting flat front (+Z) */
  setHandleAngleDeg: (deg: number) => void;
  /** 0 = released, 1 = fully pressed inward */
  setButtonPressFactor: (t: number) => void;
  /** 0 = unlocked (down), 1 = slide-locked (up) */
  setButtonLockFactor: (t: number) => void;
  /** Toggle visibility of detachable straw port & straw */
  setShowStraw: (visible: boolean) => void;
  /** 0 = fully assembled, 1 = exploded view showing internal seal, straw port & straw */
  setExplodeFactor: (t: number) => void;
  /** Apply exact official Lizzard emblem image onto the molded top cap deck */
  setLogoFromImage: (img: HTMLImageElement, maxAnisotropy?: number) => void;
  dispose: () => void;
}

/** Creates a 2D stadium / pill-shaped rounded rectangle Shape centered at (0,0). */
function createStadiumShape(width: number, height: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = width * 0.5;
  const hh = height * 0.5;
  const r = Math.min(radius, hw - 0.0005, hh - 0.0005);

  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.absarc(hw - r, -hh + r, r, -Math.PI * 0.5, 0, false);
  s.lineTo(hw, hh - r);
  s.absarc(hw - r, hh - r, r, 0, Math.PI * 0.5, false);
  s.lineTo(-hw + r, hh);
  s.absarc(-hw + r, hh - r, r, Math.PI * 0.5, Math.PI, false);
  s.lineTo(-hw, -hh + r);
  s.absarc(-hw + r, -hh + r, r, Math.PI, Math.PI * 1.5, false);
  s.closePath();
  return s;
}

/** Samples N evenly distributed points around a centered 2D stadium perimeter (CCW). */
function sampleStadiumRing(
  width: number,
  depth: number,
  cornerRadius: number,
  segments = 64
): Array<{ x: number; z: number }> {
  const shape = createStadiumShape(width, depth, cornerRadius);
  const pts = shape.getSpacedPoints(segments);
  // Remove duplicate closing point
  if (pts.length > segments) pts.pop();
  return pts.map((p) => ({ x: p.x, z: p.y }));
}

interface LoftRingSpec {
  y: number;
  width: number;
  depth: number;
  radius: number;
  zOffset?: number;
}

/**
 * Lofts a closed smooth multi-ring stadium-profile shell (`BufferGeometry`) with clean outward normals.
 * Ideal for organic injection-molded spout chimneys, protective hoods, and flared collars.
 */
function createLoftedStadiumGeometry(
  rings: LoftRingSpec[],
  radialSegments = 64,
  flipNormals = false
): THREE.BufferGeometry {
  const numRings = rings.length;
  const ringPts = rings.map((r) =>
    sampleStadiumRing(r.width, r.depth, r.radius, radialSegments)
  );

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let ri = 0; ri < numRings; ri++) {
    const spec = rings[ri];
    const v = ri / Math.max(1, numRings - 1);
    const pts = ringPts[ri];
    const zOff = spec.zOffset ?? 0;

    for (let si = 0; si <= radialSegments; si++) {
      const pt = pts[si % radialSegments];
      const u = si / radialSegments;
      positions.push(pt.x, spec.y, pt.z + zOff);
      uvs.push(u, v);
    }
  }

  const stride = radialSegments + 1;
  for (let ri = 0; ri < numRings - 1; ri++) {
    for (let si = 0; si < radialSegments; si++) {
      const a = ri * stride + si;
      const b = a + 1;
      const c = (ri + 1) * stride + si;
      const d = c + 1;
      if (flipNormals) {
        indices.push(a, b, c);
        indices.push(b, d, c);
      } else {
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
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
 * Builds the exact U-shaped ergonomic bail handle by sweeping a smoothly filleted rectangular
 * cross-section along a calibrated planar arch curve in X-Z (resting rear at handleDeg = 0°).
 */
function createHandleBailGeometry(): THREE.BufferGeometry {
  // Calibrated from top view `image_928d6a09.png` & side view `image_410d3747.png`:
  // Pivot hub centers at x = ±38.2 mm, z = 0 mm; outer crown reaches z = -64.6 mm!
  const controlPts = [
    new THREE.Vector3(-38.2 * MM, 0, -2.0 * MM),
    new THREE.Vector3(-39.6 * MM, 0, -16.0 * MM),
    new THREE.Vector3(-38.8 * MM, 0, -33.0 * MM),
    new THREE.Vector3(-31.8 * MM, 0, -49.5 * MM),
    new THREE.Vector3(-17.8 * MM, 0, -60.2 * MM),
    new THREE.Vector3(0, 0, -63.4 * MM),
    new THREE.Vector3(17.8 * MM, 0, -60.2 * MM),
    new THREE.Vector3(31.8 * MM, 0, -49.5 * MM),
    new THREE.Vector3(38.8 * MM, 0, -33.0 * MM),
    new THREE.Vector3(39.6 * MM, 0, -16.0 * MM),
    new THREE.Vector3(38.2 * MM, 0, -2.0 * MM),
  ];

  const curve = new THREE.CatmullRomCurve3(controlPts, false, 'centripetal', 0.5);
  const pathSegs = 128;
  const crossSegs = 40;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const up = new THREE.Vector3(0, 1, 0);
  const tangent = new THREE.Vector3();
  const normal = new THREE.Vector3();

  const startCenter = curve.getPointAt(0);
  const endCenter = curve.getPointAt(1);

  for (let i = 0; i <= pathSegs; i++) {
    const t = i / pathSegs;
    const center = curve.getPointAt(t);
    curve.getTangentAt(t, tangent).normalize();
    // Outward horizontal normal in X-Z plane
    normal.crossVectors(tangent, up).normalize();

    // Gentle ergonomic taper: slightly taller band near pivot hubs (13.6 mm) -> sleek 11.4 mm at crown
    const crownWeight = Math.sin(t * Math.PI);
    const bandHeight = (13.6 - crownWeight * 2.1) * MM;
    const bandThick = (4.8 - crownWeight * 0.4) * MM;
    const cornerR = 1.95 * MM;

    const ring2d = sampleStadiumRing(bandThick, bandHeight, cornerR, crossSegs);

    for (let j = 0; j <= crossSegs; j++) {
      const p2 = ring2d[j % crossSegs];
      const wx = center.x + normal.x * p2.x;
      const wy = center.y + p2.z;
      const wz = center.z + normal.z * p2.x;
      positions.push(wx, wy, wz);
      uvs.push(t * 4, j / crossSegs);
    }
  }

  const stride = crossSegs + 1;
  for (let i = 0; i < pathSegs; i++) {
    for (let j = 0; j < crossSegs; j++) {
      const a = i * stride + j;
      const b = a + 1;
      const c = (i + 1) * stride + j;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  // Watertight end-caps at both pivot ends (i = 0 and i = pathSegs) so handle mesh has 0 open boundaries
  const startCenterIdx = positions.length / 3;
  positions.push(startCenter.x, startCenter.y, startCenter.z);
  uvs.push(0, 0.5);
  for (let j = 0; j < crossSegs; j++) {
    indices.push(startCenterIdx, j, j + 1);
  }

  const endCenterIdx = positions.length / 3;
  positions.push(endCenter.x, endCenter.y, endCenter.z);
  uvs.push(4, 0.5);
  const lastRingStart = pathSegs * stride;
  for (let j = 0; j < crossSegs; j++) {
    indices.push(endCenterIdx, lastRingStart + j + 1, lastRingStart + j);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Creates a centered, softly beveled injection-molded rectangular block (zero sharp CNC edges). */
function createBeveledBlockGeometry(
  width: number,
  height: number,
  depth: number,
  cornerR: number,
  bevel: number,
  bevelSegments = 6
): THREE.BufferGeometry {
  const b = Math.min(bevel, width * 0.22, height * 0.22, depth * 0.32);
  const innerW = Math.max(0.002, width - b * 2);
  const innerH = Math.max(0.002, height - b * 2);
  const innerD = Math.max(0.002, depth - b * 2);
  const r = Math.min(cornerR, innerW * 0.45, innerH * 0.45);
  const shape = createStadiumShape(innerW, innerH, r);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: innerD,
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments,
    curveSegments: 24,
  });
  geo.translate(0, 0, -innerD * 0.5);
  geo.computeVertexNormals();
  return geo;
}

/** Builds a semicircular D-wing crescent cheek (Left or Right top shoulder of Lid Base). */
function createCrescentCheekGeometry(side: -1 | 1): THREE.BufferGeometry {
  const R = 33.9 * MM;
  const xCut = 21.75 * MM;
  const halfAngle = Math.acos(xCut / R);

  const shape = new THREE.Shape();
  if (side === 1) {
    // Right cheek (+X): arc from -halfAngle to +halfAngle
    shape.absarc(0, 0, R, -halfAngle, halfAngle, false);
    shape.lineTo(xCut, -Math.sin(halfAngle) * R);
  } else {
    // Left cheek (-X): arc from PI - halfAngle to PI + halfAngle
    shape.absarc(0, 0, R, Math.PI - halfAngle, Math.PI + halfAngle, false);
    shape.lineTo(-xCut, Math.sin(halfAngle) * R);
  }
  shape.closePath();

  const extrudeH = 5.0 * MM;
  const bevel = 0.62 * MM;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeH,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.72,
    bevelSegments: 8,
    curveSegments: 56,
  });

  // ExtrudeGeometry extrudes along +Z with shape in X-Y; rotate -90° around X so shape lies in X-Z and extrudes along +Y!
  geo.rotateX(-Math.PI * 0.5);
  // Shift vertically so bottom sits cleanly inside channel deck at y = 24.4 mm and top bevel reaches y = 30.0 mm
  geo.translate(0, 24.38 * MM, 0);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the closed Flip-Top Cap main plate (`x = ±21.1 mm`, following the circular outer lid contour
 * front & rear, with an authentic hollowed underside tray & molded perimeter reinforcement lip).
 */
function createCapDeckShape(inset = 0): THREE.Shape {
  const R = (33.7 - inset) * MM;
  const xHalf = (21.05 - inset) * MM;
  const zFrontEdge = Math.sqrt(Math.max(0.01, R * R - xHalf * xHalf)); // ~26.3 mm
  const frontArcHalf = Math.asin(Math.min(0.999, xHalf / R));

  // Rear edge ends cleanly just ahead of the rear hinge barrel at z = -25.2 mm
  const zRearSide = (-24.4 + inset) * MM;
  const zRearMid = (-27.8 + inset) * MM;

  const s = new THREE.Shape();
  // Note: When rotated -90° around X, Shape (x, y) -> World (x, 0, -y)!
  // So shapeY = -worldZ: Front (+Z) is shapeY < 0, Rear (-Z) is shapeY > 0!
  s.moveTo(-xHalf, -zRearSide);
  // Left straight side going toward front (+Z -> negative shapeY)
  s.lineTo(-xHalf, -zFrontEdge);
  // Front circular arc matching outer lid cylinder
  s.absarc(0, 0, R, -Math.PI * 0.5 - frontArcHalf, -Math.PI * 0.5 + frontArcHalf, false);
  // Right straight side going back toward rear
  s.lineTo(xHalf, -zRearSide);
  // Rear contoured shoulder curving cleanly into rear hinge barrel
  s.quadraticCurveTo(xHalf * 0.78, -zRearMid, 8.6 * MM, -zRearMid);
  s.lineTo(-8.6 * MM, -zRearMid);
  s.quadraticCurveTo(-xHalf * 0.78, -zRearMid, -xHalf, -zRearSide);
  s.closePath();
  return s;
}

/**
 * Builds a realistic helical internal bottle thread sweeping smoothly along the underside bore.
 */
function createInternalThreadsGeometry(): THREE.BufferGeometry {
  const turns = 3.1;
  const steps = 160;
  const rInner = 28.55 * MM;
  const yStart = 4.2 * MM;
  const yEnd = 17.6 * MM;

  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * turns * Math.PI * 2;
    const y = yStart + t * (yEnd - yStart);
    // Taper gently in/out at very start and end of thread lead-in
    const lead = Math.min(1, t * 14, (1 - t) * 14);
    const r = rInner + (1 - lead) * 0.75 * MM;
    pts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, steps, 0.85 * MM, 8, false);
}

/**
 * Builds the complete, millimeter-accurate, mechanically articulated 3D Lizzard Flask 2.0 Flow Lid
 * (matte VDI-24 textured black polypropylene, radial brushed stainless steel hardware,
 * frosted translucent silicone seals, internal dual-function sip/pour spout, slide-to-lock action button,
 * and detachable straw port + sipping straw).
 */
export function createFlowLid(textures: FlowLidTextureBundle): FlowLidRig {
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
  // 1. CALIBRATED PBR MATERIALS (Distinct roughness/metalness contrast!)
  // =========================================================================

  // Primary silky-matte injection-molded black polypropylene (main lid shell, cap, handle)
  const matteBlackPP = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#191a1e'),
      roughness: 0.48,
      metalness: 0.03,
      normalMap: textures.moldGrainNormal,
      normalScale: new THREE.Vector2(0.07, 0.07),
      roughnessMap: textures.moldGrainRoughness,
      clearcoat: 0.10,
      clearcoatRoughness: 0.42,
      envMapIntensity: 1.0,
    })
  );

  // Smooth satin black polypropylene for lip-contact drinking spout & inner glossy recessed pockets
  const satinSpoutPP = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#16171b'),
      roughness: 0.30,
      metalness: 0.03,
      clearcoat: 0.16,
      clearcoatRoughness: 0.30,
      envMapIntensity: 1.05,
    })
  );

  // Action button silky-matte black with crisp tactile contrast
  const actionButtonPP = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#1d1e23'),
      roughness: 0.44,
      metalness: 0.03,
      normalMap: textures.moldGrainNormal,
      normalScale: new THREE.Vector2(0.06, 0.06),
      roughnessMap: textures.moldGrainRoughness,
      clearcoat: 0.11,
      clearcoatRoughness: 0.38,
      envMapIntensity: 1.0,
    })
  );

  // Deep matte dark interior cavity for deep spout bore & keyhole detent slots
  const cavityDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#090a0d'),
      roughness: 0.85,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
  );

  // Molded Lizzard Shield Crest deck plate material (seamless match to matteBlackPP!)
  const capLogoMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#191a1e'),
      roughness: 0.52,
      metalness: 0.05,
      normalMap: textures.capDeckLogoNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      aoMap: textures.capDeckLogoAo,
      aoMapIntensity: 0.85,
      clearcoat: 0.08,
      clearcoatRoughness: 0.48,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      envMapIntensity: 1.0,
    })
  );

  // Underside "A-1" cavity stamp face material
  const a1StampMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#191a1e'),
      roughness: 0.50,
      metalness: 0.04,
      normalMap: textures.a1StampNormal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      clearcoat: 0.06,
      clearcoatRoughness: 0.50,
    })
  );

  // Radial lathe-brushed 304 stainless steel (handle pivot buttons!)
  const brushedSteelCapMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#d9dde2'),
      metalness: 0.94,
      roughness: 0.24,
      normalMap: textures.brushedSteelNormal,
      normalScale: new THREE.Vector2(0.22, 0.22),
      roughnessMap: textures.brushedSteelRoughness,
      clearcoat: 0.14,
      clearcoatRoughness: 0.20,
      envMapIntensity: 1.35,
    })
  );

  // Machined bright stainless steel for hinge axle pin, button rocker pin & torsion spring
  const steelPinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#cfd4da'),
      metalness: 0.95,
      roughness: 0.20,
      envMapIntensity: 1.35,
    })
  );

  // Frosted milky-blue-white food-grade translucent silicone (spout plug, vent valve, O-ring!)
  // Matches `image_928d6a09.png` & `image_7c4980b9.png` milky cool-white silicone tint!
  const siliconeSealMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#c8d5e6'),
      roughness: 0.38,
      metalness: 0.0,
      clearcoat: 0.22,
      clearcoatRoughness: 0.36,
      sheen: 0.25,
      sheenColor: new THREE.Color('#eef4fc'),
      sheenRoughness: 0.65,
      transparent: true,
      opacity: 0.94,
      envMapIntensity: 0.95,
    })
  );

  // Semi-translucent food-grade PP sipping straw
  const strawMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#dbe3ec'),
      roughness: 0.28,
      metalness: 0.0,
      clearcoat: 0.35,
      clearcoatRoughness: 0.24,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false,
      envMapIntensity: 1.0,
    })
  );

  // =========================================================================
  // 2. ROOT HIERARCHY
  // =========================================================================
  const root = new THREE.Group();
  root.name = 'LizzardFlowLidRoot';

  const baseGroup = new THREE.Group();
  baseGroup.name = 'LidBaseGroup';
  root.add(baseGroup);

  // =========================================================================
  // 3. LID BASE — MAIN CYLINDRICAL BODY, CRESCENT CHEEKS, INTERNAL BORE & THREADS
  // =========================================================================
  // Solid double-walled lower shell (y = 0..24.45 mm) via closed, softly filleted LatheGeometry!
  const baseProfile: THREE.Vector2[] = [
    // Inner ceiling center -> outward to annular O-ring seat groove
    new THREE.Vector2(0.001, 22.8 * MM),
    new THREE.Vector2(26.8 * MM, 22.8 * MM),
    new THREE.Vector2(27.0 * MM, 23.2 * MM),
    new THREE.Vector2(29.8 * MM, 23.2 * MM),
    new THREE.Vector2(29.8 * MM, 20.6 * MM),
    // Inner threaded bore wall straight down to bottom chamfer
    new THREE.Vector2(28.8 * MM, 20.2 * MM),
    new THREE.Vector2(28.8 * MM, 0.9 * MM),
    new THREE.Vector2(29.05 * MM, 0.3 * MM),
    new THREE.Vector2(29.45 * MM, 0.0 * MM),
    // Bottom flat rim resting on bottle shoulder with smooth molded corner fillet
    new THREE.Vector2(31.9 * MM, 0.0 * MM),
    new THREE.Vector2(32.4 * MM, 0.2 * MM),
    new THREE.Vector2(32.75 * MM, 0.65 * MM),
    // Smoothly molded lower lip inset flare (soft multi-point S-curve, zero harsh machined step)
    new THREE.Vector2(32.98 * MM, 1.55 * MM),
    new THREE.Vector2(33.15 * MM, 2.25 * MM),
    new THREE.Vector2(33.48 * MM, 2.68 * MM),
    new THREE.Vector2(33.82 * MM, 3.05 * MM),
    new THREE.Vector2(33.98 * MM, 3.55 * MM),
    // Main outer vertical cylindrical wall up to softly filleted channel deck shoulder
    new THREE.Vector2(34.0 * MM, 23.45 * MM),
    new THREE.Vector2(33.92 * MM, 23.95 * MM),
    new THREE.Vector2(33.72 * MM, 24.3 * MM),
    new THREE.Vector2(33.4 * MM, 24.45 * MM),
    // Flat recessed central channel deck (y = 24.45 mm)
    new THREE.Vector2(0.001, 24.45 * MM),
  ];

  const baseShellGeo = trackGeo(new THREE.LatheGeometry(baseProfile, 128));
  baseShellGeo.computeVertexNormals();
  const baseShellMesh = new THREE.Mesh(baseShellGeo, matteBlackPP);
  baseShellMesh.castShadow = true;
  baseShellMesh.receiveShadow = true;
  baseGroup.add(baseShellMesh);

  // Left & Right Raised Semicircular Crescent Cheeks (y = 24.45 .. 30.0 mm)
  const rightCheekMesh = new THREE.Mesh(trackGeo(createCrescentCheekGeometry(1)), matteBlackPP);
  rightCheekMesh.castShadow = true;
  rightCheekMesh.receiveShadow = true;
  baseGroup.add(rightCheekMesh);

  const leftCheekMesh = new THREE.Mesh(trackGeo(createCrescentCheekGeometry(-1)), matteBlackPP);
  leftCheekMesh.castShadow = true;
  leftCheekMesh.receiveShadow = true;
  baseGroup.add(leftCheekMesh);

  // Rear circular stepped wall immediately behind hinge ears (completes cylinder rim cleanly!)
  const rearWallShape = new THREE.Shape();
  const Rbase = 33.9 * MM;
  const xEarOuter = 21.75 * MM;
  const rearAngle = Math.asin(xEarOuter / Rbase);
  rearWallShape.absarc(0, 0, Rbase, Math.PI * 0.5 - rearAngle, Math.PI * 0.5 + rearAngle, false);
  rearWallShape.lineTo(-xEarOuter, 25.0 * MM);
  rearWallShape.lineTo(xEarOuter, 25.0 * MM);
  rearWallShape.closePath();
  const rearRimGeo = trackGeo(
    new THREE.ExtrudeGeometry(rearWallShape, {
      depth: 2.2 * MM,
      bevelEnabled: true,
      bevelThickness: 0.48 * MM,
      bevelSize: 0.42 * MM,
      bevelSegments: 8,
      curveSegments: 48,
    })
  );
  rearRimGeo.rotateX(-Math.PI * 0.5);
  rearRimGeo.translate(0, 24.42 * MM, 0);
  const rearRimMesh = new THREE.Mesh(rearRimGeo, matteBlackPP);
  rearRimMesh.castShadow = true;
  rearRimMesh.receiveShadow = true;
  baseGroup.add(rearRimMesh);

  // Helical internal bottle screw threads (visible when orbiting underneath!)
  const threadsMesh = new THREE.Mesh(trackGeo(createInternalThreadsGeometry()), matteBlackPP);
  threadsMesh.receiveShadow = true;
  baseGroup.add(threadsMesh);

  // Translucent silicone sealing O-ring gasket seated in underside annular groove
  const oRingGroup = new THREE.Group();
  const oRingMesh = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(28.3 * MM, 1.45 * MM, 20, 72)),
    siliconeSealMat
  );
  oRingMesh.rotation.x = Math.PI * 0.5;
  oRingMesh.position.y = 21.8 * MM;
  oRingGroup.add(oRingMesh);
  baseGroup.add(oRingGroup);

  // =========================================================================
  // 4. REAR 3-KNUCKLE SPRING HINGE EARS + STAINLESS AXLE PIN + TORSION SPRING
  // =========================================================================
  const HINGE_Y = 30.8 * MM;
  const HINGE_Z = -28.2 * MM;

  // Rounded-top ear profile in Y-Z plane, extruded along X
  const earShape = new THREE.Shape();
  const earR = 4.6 * MM;
  earShape.moveTo(-4.8 * MM, 24.0 * MM);
  earShape.lineTo(4.6 * MM, 24.0 * MM);
  earShape.lineTo(4.6 * MM, HINGE_Y);
  earShape.absarc(0, HINGE_Y, earR, 0, Math.PI, false);
  earShape.lineTo(-4.8 * MM, 24.0 * MM);
  earShape.closePath();

  const earGeo = trackGeo(
    new THREE.ExtrudeGeometry(earShape, {
      depth: 3.8 * MM,
      bevelEnabled: true,
      bevelThickness: 0.48 * MM,
      bevelSize: 0.38 * MM,
      bevelSegments: 8,
      curveSegments: 40,
    })
  );
  // Rotate so shape (Z_local, Y_local) maps onto world (Z, Y) and extrudes along +X
  earGeo.rotateY(Math.PI * 0.5);
  earGeo.translate(0, 0, HINGE_Z);

  const leftEar = new THREE.Mesh(earGeo, matteBlackPP);
  leftEar.position.x = -12.4 * MM;
  leftEar.castShadow = true;
  leftEar.receiveShadow = true;
  baseGroup.add(leftEar);

  const rightEar = new THREE.Mesh(earGeo, matteBlackPP);
  rightEar.position.x = 8.6 * MM;
  rightEar.castShadow = true;
  rightEar.receiveShadow = true;
  baseGroup.add(rightEar);

  // Stainless steel hinge axle pin (gleaming ends clearly visible in `image_410d3747.png`!)
  const hingePinGeo = trackGeo(new THREE.CylinderGeometry(1.15 * MM, 1.15 * MM, 25.8 * MM, 20));
  hingePinGeo.rotateZ(Math.PI * 0.5);
  const hingePinMesh = new THREE.Mesh(hingePinGeo, steelPinMat);
  hingePinMesh.position.set(0, HINGE_Y, HINGE_Z);
  baseGroup.add(hingePinMesh);

  // Subtle stainless torsion spring coils inside the left & right hinge slots (`image_7c4980b9.png`)
  for (const sx of [-7.9, -7.2, 7.2, 7.9]) {
    const coilMesh = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.1 * MM, 0.38 * MM, 10, 24)),
      steelPinMat
    );
    coilMesh.rotation.y = Math.PI * 0.5;
    coilMesh.position.set(sx * MM, HINGE_Y, HINGE_Z);
    baseGroup.add(coilMesh);
  }

  // =========================================================================
  // 5. INTERNAL DUAL-FUNCTION SIP/POUR SPOUT NOZZLE & SILICONE AIR VENT
  // =========================================================================
  const SPOUT_Z = 15.6 * MM;

  // True thick-walled hollow stadium drinking spout (outer flare -> smooth rounded lip -> deep inner bore!)
  const spoutOuterRings: LoftRingSpec[] = [
    { y: 24.3 * MM, width: 30.0 * MM, depth: 17.6 * MM, radius: 8.6 * MM, zOffset: SPOUT_Z },
    { y: 25.4 * MM, width: 27.0 * MM, depth: 14.8 * MM, radius: 7.2 * MM, zOffset: SPOUT_Z },
    { y: 27.4 * MM, width: 25.4 * MM, depth: 13.4 * MM, radius: 6.5 * MM, zOffset: SPOUT_Z },
    { y: 34.0 * MM, width: 24.1 * MM, depth: 12.1 * MM, radius: 5.9 * MM, zOffset: SPOUT_Z },
    { y: 37.9 * MM, width: 23.4 * MM, depth: 11.4 * MM, radius: 5.5 * MM, zOffset: SPOUT_Z },
    // Rounded drinking lip crown
    { y: 38.9 * MM, width: 22.4 * MM, depth: 10.4 * MM, radius: 5.0 * MM, zOffset: SPOUT_Z },
    { y: 39.15 * MM, width: 21.0 * MM, depth: 9.0 * MM, radius: 4.3 * MM, zOffset: SPOUT_Z },
    { y: 38.8 * MM, width: 19.6 * MM, depth: 7.6 * MM, radius: 3.6 * MM, zOffset: SPOUT_Z },
    // Deep inner drinking bore channel
    { y: 36.5 * MM, width: 18.8 * MM, depth: 6.9 * MM, radius: 3.3 * MM, zOffset: SPOUT_Z },
    { y: 24.0 * MM, width: 17.6 * MM, depth: 6.4 * MM, radius: 3.1 * MM, zOffset: SPOUT_Z },
  ];
  const spoutMesh = new THREE.Mesh(
    trackGeo(createLoftedStadiumGeometry(spoutOuterRings, 64, false)),
    satinSpoutPP
  );
  spoutMesh.castShadow = true;
  spoutMesh.receiveShadow = true;
  baseGroup.add(spoutMesh);

  // Dark deep throat cap at bottom of spout bore so no background leaks through when peering inside
  const spoutFloorGeo = trackGeo(new THREE.PlaneGeometry(18.0 * MM, 7.0 * MM));
  spoutFloorGeo.rotateX(-Math.PI * 0.5);
  const spoutFloorMesh = new THREE.Mesh(spoutFloorGeo, cavityDarkMat);
  spoutFloorMesh.position.set(0, 24.6 * MM, SPOUT_Z);
  baseGroup.add(spoutFloorMesh);

  // Translucent Frosted-White Silicone Air Vent Valve (closed outward-winding Lathe profile!)
  const VENT_Z = -11.4 * MM;
  const ventProfile: THREE.Vector2[] = [
    new THREE.Vector2(1.05 * MM, 24.1 * MM),
    new THREE.Vector2(4.7 * MM, 24.4 * MM),
    new THREE.Vector2(4.55 * MM, 25.55 * MM),
    new THREE.Vector2(4.25 * MM, 25.92 * MM),
    new THREE.Vector2(3.85 * MM, 26.05 * MM),
    new THREE.Vector2(1.4 * MM, 26.05 * MM),
    new THREE.Vector2(1.12 * MM, 25.92 * MM),
    new THREE.Vector2(1.05 * MM, 25.75 * MM),
    new THREE.Vector2(1.05 * MM, 24.1 * MM),
  ];
  const ventMesh = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(ventProfile, 48)),
    siliconeSealMat
  );
  ventMesh.position.set(0, 0, VENT_Z);
  ventMesh.receiveShadow = true;
  baseGroup.add(ventMesh);

  // Dark crisp central pinhole inside the silicone air vent
  const ventHoleMesh = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.02 * MM, 1.02 * MM, 1.9 * MM, 20)),
    cavityDarkMat
  );
  ventHoleMesh.position.set(0, 24.9 * MM, VENT_Z);
  baseGroup.add(ventHoleMesh);

  // Underside silicone air-vent umbrella retainer disc (visible from underneath!)
  const ventUnderMesh = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(4.2 * MM, 3.6 * MM, 1.4 * MM, 28)),
    siliconeSealMat
  );
  ventUnderMesh.position.set(0, 22.1 * MM, VENT_Z);
  baseGroup.add(ventUnderMesh);

  // =========================================================================
  // 6. DETACHABLE STRAW PORT & DETACHABLE SIPPING STRAW (`image_23e058d5.png`)
  // =========================================================================
  const strawPortGroup = new THREE.Group();
  strawPortGroup.position.set(0, 22.8 * MM, SPOUT_Z);
  baseGroup.add(strawPortGroup);

  // Stepped cylindrical Detachable Straw Port socket matching schematic `image_23e058d5.png`
  const strawPortProfile: THREE.Vector2[] = [
    new THREE.Vector2(4.15 * MM, -11.4 * MM),
    new THREE.Vector2(4.75 * MM, -11.4 * MM),
    new THREE.Vector2(5.1 * MM, -6.2 * MM),
    new THREE.Vector2(6.2 * MM, -5.4 * MM),
    new THREE.Vector2(6.2 * MM, 0.2 * MM),
    new THREE.Vector2(4.3 * MM, 0.2 * MM),
    new THREE.Vector2(4.15 * MM, -11.4 * MM),
  ];
  const strawPortMesh = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(strawPortProfile, 36)),
    siliconeSealMat
  );
  strawPortMesh.castShadow = true;
  strawPortGroup.add(strawPortMesh);

  // Detachable Translucent Sipping Straw (`image_23e058d5.png`)
  const strawGroup = new THREE.Group();
  strawGroup.position.set(0, 12.2 * MM, SPOUT_Z);
  baseGroup.add(strawGroup);

  const strawLength = 112.0 * MM;
  // Outward-winding closed Lathe profile (inner bore goes down, outer wall goes up!)
  const strawProfile: THREE.Vector2[] = [
    new THREE.Vector2(3.3 * MM, 0),
    new THREE.Vector2(3.3 * MM, -strawLength),
    new THREE.Vector2(4.1 * MM, -strawLength),
    new THREE.Vector2(4.1 * MM, 0),
    new THREE.Vector2(3.3 * MM, 0),
  ];
  const strawMesh = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(strawProfile, 40)),
    strawMat
  );
  strawGroup.add(strawMesh);

  // =========================================================================
  // 7. FRONT ACTION BUTTON WITH SLIDE-TO-LOCK MECHANISM (`image_7b8680c2.png`)
  // =========================================================================
  const housingGroup = new THREE.Group();
  baseGroup.add(housingGroup);

  // Outer raised protective bezel frame around front action button
  const bezelOuter = createStadiumShape(23.8 * MM, 25.0 * MM, 3.6 * MM);
  const bezelHole = createStadiumShape(18.8 * MM, 20.4 * MM, 2.5 * MM);
  bezelOuter.holes.push(bezelHole);

  const bezelGeo = trackGeo(
    new THREE.ExtrudeGeometry(bezelOuter, {
      depth: 8.4 * MM,
      bevelEnabled: true,
      bevelThickness: 0.78 * MM,
      bevelSize: 0.62 * MM,
      bevelSegments: 8,
      curveSegments: 36,
    })
  );
  const bezelMesh = new THREE.Mesh(bezelGeo, matteBlackPP);
  bezelMesh.position.set(0, 16.0 * MM, 30.8 * MM);
  bezelMesh.castShadow = true;
  bezelMesh.receiveShadow = true;
  housingGroup.add(bezelMesh);

  // Dark recessed backing wall inside the button well (prevents seeing gaps behind button!)
  const wellBackMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(19.2 * MM, 21.0 * MM, 2.4 * MM)),
    cavityDarkMat
  );
  wellBackMesh.position.set(0, 16.0 * MM, 34.4 * MM);
  housingGroup.add(wellBackMesh);

  // Top arched latch bridge straddling above the button bezel (`image_7b8680c2.png`)
  const bridgeOuter = createStadiumShape(23.6 * MM, 6.2 * MM, 2.2 * MM);
  const bridgeGeo = trackGeo(
    new THREE.ExtrudeGeometry(bridgeOuter, {
      depth: 7.4 * MM,
      bevelEnabled: true,
      bevelThickness: 0.60 * MM,
      bevelSize: 0.48 * MM,
      bevelSegments: 8,
      curveSegments: 32,
    })
  );
  const bridgeMesh = new THREE.Mesh(bridgeGeo, matteBlackPP);
  bridgeMesh.position.set(0, 27.6 * MM, 30.8 * MM);
  bridgeMesh.castShadow = true;
  bridgeMesh.receiveShadow = true;
  housingGroup.add(bridgeMesh);

  // Stainless steel horizontal rocker pivot pin peeking out both flanks of button housing (`image_410d3747.png`!)
  const btnPinGeo = trackGeo(new THREE.CylinderGeometry(0.9 * MM, 0.9 * MM, 25.2 * MM, 24));
  btnPinGeo.rotateZ(Math.PI * 0.5);
  const btnPinMesh = new THREE.Mesh(btnPinGeo, steelPinMat);
  btnPinMesh.position.set(0, 16.5 * MM, 36.2 * MM);
  housingGroup.add(btnPinMesh);

  // Interactive Press + Slide-to-Lock Action Button Plate (`buttonSlideGroup`)
  const buttonRockerPivot = new THREE.Group();
  buttonRockerPivot.position.set(0, 16.5 * MM, 36.2 * MM);
  housingGroup.add(buttonRockerPivot);

  const buttonSlideGroup = new THREE.Group();
  buttonRockerPivot.add(buttonSlideGroup);

  const btnPlateShape = createStadiumShape(17.4 * MM, 17.8 * MM, 2.4 * MM);
  const btnPlateGeo = trackGeo(
    new THREE.ExtrudeGeometry(btnPlateShape, {
      depth: 3.4 * MM,
      bevelEnabled: true,
      bevelThickness: 0.68 * MM,
      bevelSize: 0.58 * MM,
      bevelSegments: 8,
      curveSegments: 36,
    })
  );
  const btnPlateMesh = new THREE.Mesh(btnPlateGeo, actionButtonPP);
  btnPlateMesh.position.set(0, -1.0 * MM, -0.4 * MM);
  btnPlateMesh.castShadow = true;
  btnPlateMesh.receiveShadow = true;
  buttonSlideGroup.add(btnPlateMesh);

  // Twin signature horizontal raised tactile grip bars (`image_7b8680c2.png` & `image_20521985.png`)
  const barShape = createStadiumShape(9.4 * MM, 1.55 * MM, 0.72 * MM);
  const barGeo = trackGeo(
    new THREE.ExtrudeGeometry(barShape, {
      depth: 0.75 * MM,
      bevelEnabled: true,
      bevelThickness: 0.28 * MM,
      bevelSize: 0.24 * MM,
      bevelSegments: 6,
      curveSegments: 24,
    })
  );
  for (const by of [2.5, -0.7]) {
    const barMesh = new THREE.Mesh(barGeo, actionButtonPP);
    barMesh.position.set(0, by * MM, 3.55 * MM);
    barMesh.castShadow = true;
    barMesh.receiveShadow = true;
    buttonSlideGroup.add(barMesh);
  }

  // Softly beveled top lock detent tab that moves up to engage the flip-cap lip when locked
  const lockCatchMesh = new THREE.Mesh(
    trackGeo(createBeveledBlockGeometry(11.0 * MM, 2.6 * MM, 2.2 * MM, 0.6 * MM, 0.35 * MM, 5)),
    actionButtonPP
  );
  lockCatchMesh.position.set(0, 9.6 * MM, -1.2 * MM);
  buttonSlideGroup.add(lockCatchMesh);

  // =========================================================================
  // 8. FLIP-TOP PROTECTIVE LID CAP (`capPivotGroup` hinged at rear!)
  // =========================================================================
  const capPivotGroup = new THREE.Group();
  capPivotGroup.name = 'FlipCapPivot';
  capPivotGroup.position.set(0, HINGE_Y, HINGE_Z);
  root.add(capPivotGroup);

  // Inner content group shifted by (-0, -HINGE_Y, -HINGE_Z) so every cap part uses intuitive closed-lid coordinates!
  const capBodyGroup = new THREE.Group();
  capBodyGroup.position.set(0, -HINGE_Y, -HINGE_Z);
  capPivotGroup.add(capBodyGroup);

  // 8A. Main Cap Deck Plate (y = 26.8 .. 30.0 mm) + Underside Recessed Perimeter Wall (y = 24.8 .. 26.8 mm)
  const capOuterShape = createCapDeckShape(0);
  const capTopGeo = trackGeo(
    new THREE.ExtrudeGeometry(capOuterShape, {
      depth: 2.6 * MM,
      bevelEnabled: true,
      bevelThickness: 0.52 * MM,
      bevelSize: 0.46 * MM,
      bevelSegments: 8,
      curveSegments: 56,
    })
  );
  capTopGeo.rotateX(-Math.PI * 0.5);
  capTopGeo.translate(0, 26.88 * MM, 0);
  const capTopMesh = new THREE.Mesh(capTopGeo, matteBlackPP);
  capTopMesh.castShadow = true;
  capTopMesh.receiveShadow = true;
  capBodyGroup.add(capTopMesh);

  // Underside perimeter reinforcement skirt (creates the crisp framed tray visible in `image_7c4980b9.png`!)
  const capSkirtOuter = createCapDeckShape(0.2);
  const capSkirtInner = createCapDeckShape(2.6);
  capSkirtOuter.holes.push(capSkirtInner);
  const capSkirtGeo = trackGeo(
    new THREE.ExtrudeGeometry(capSkirtOuter, {
      depth: 2.2 * MM,
      bevelEnabled: true,
      bevelThickness: 0.28 * MM,
      bevelSize: 0.24 * MM,
      bevelSegments: 6,
      curveSegments: 48,
    })
  );
  capSkirtGeo.rotateX(-Math.PI * 0.5);
  capSkirtGeo.translate(0, 24.95 * MM, 0);
  const capSkirtMesh = new THREE.Mesh(capSkirtGeo, matteBlackPP);
  capSkirtMesh.castShadow = true;
  capSkirtMesh.receiveShadow = true;
  capBodyGroup.add(capSkirtMesh);

  // 8B. Softly Beveled Front Snap-Latch Hook Tab + Twin Side Guide Cheeks (`image_7c4980b9.png` top of open cap!)
  const latchNoseGeo = trackGeo(
    createBeveledBlockGeometry(13.6 * MM, 3.6 * MM, 5.2 * MM, 0.9 * MM, 0.48 * MM, 6)
  );
  const latchNoseMesh = new THREE.Mesh(latchNoseGeo, matteBlackPP);
  latchNoseMesh.position.set(0, 27.6 * MM, 34.4 * MM);
  latchNoseMesh.castShadow = true;
  latchNoseMesh.receiveShadow = true;
  capBodyGroup.add(latchNoseMesh);

  // Softly beveled catch ridge on front nose
  const latchHookLip = new THREE.Mesh(
    trackGeo(createBeveledBlockGeometry(10.6 * MM, 1.8 * MM, 1.9 * MM, 0.45 * MM, 0.30 * MM, 5)),
    matteBlackPP
  );
  latchHookLip.position.set(0, 26.2 * MM, 36.2 * MM);
  capBodyGroup.add(latchHookLip);

  const guideCheekGeo = trackGeo(
    createBeveledBlockGeometry(2.0 * MM, 3.8 * MM, 4.4 * MM, 0.45 * MM, 0.30 * MM, 5)
  );
  for (const sx of [-8.2, 8.2]) {
    const guideCheek = new THREE.Mesh(guideCheekGeo, matteBlackPP);
    guideCheek.position.set(sx * MM, 27.3 * MM, 33.4 * MM);
    capBodyGroup.add(guideCheek);
  }

  // 8C. Central Rear Hinge Knuckle Barrel (fits cleanly between the two base hinge ears!)
  const centerKnuckleGeo = trackGeo(
    new THREE.CylinderGeometry(4.5 * MM, 4.5 * MM, 15.8 * MM, 48)
  );
  centerKnuckleGeo.rotateZ(Math.PI * 0.5);
  const centerKnuckleMesh = new THREE.Mesh(centerKnuckleGeo, matteBlackPP);
  centerKnuckleMesh.position.set(0, HINGE_Y, HINGE_Z);
  centerKnuckleMesh.castShadow = true;
  centerKnuckleMesh.receiveShadow = true;
  capBodyGroup.add(centerKnuckleMesh);

  // Softly molded transition web joining central knuckle cleanly to cap deck
  const knuckleWeb = new THREE.Mesh(
    trackGeo(createBeveledBlockGeometry(15.8 * MM, 4.4 * MM, 5.6 * MM, 1.0 * MM, 0.52 * MM, 6)),
    matteBlackPP
  );
  knuckleWeb.position.set(0, 28.4 * MM, -26.0 * MM);
  knuckleWeb.castShadow = true;
  knuckleWeb.receiveShadow = true;
  capBodyGroup.add(knuckleWeb);

  // 8D. Molded Lizzard Shield Crest on Flat Top Cap Deck (`image_928d6a09.png` & `image_6f6fe9c1.png`)
  const logoPlaneGeo = trackGeo(new THREE.PlaneGeometry(21.4 * MM, 23.8 * MM));
  logoPlaneGeo.rotateX(-Math.PI * 0.5);
  // Set uv2 for aoMap support in Three.js MeshPhysicalMaterial
  logoPlaneGeo.setAttribute('uv2', logoPlaneGeo.attributes.uv);
  const logoPlaneMesh = new THREE.Mesh(logoPlaneGeo, capLogoMat);
  logoPlaneMesh.position.set(0, 30.015 * MM, -7.2 * MM);
  logoPlaneMesh.receiveShadow = true;
  capBodyGroup.add(logoPlaneMesh);

  // 8E. Raised Tapered Spout Cover Tower / Hood (Hollow exterior + interior cavity!)
  // Measured directly from `image_7b8680c2.png` (front) & `image_410d3747.png` (side):
  // Rises from cap deck (y = 30.0 mm) to crown (y = 50.2 mm), smoothly flared cove base,
  // stepped stadium bezel window on top, and deep recessed interior spout pocket underneath!
  const hoodRings: LoftRingSpec[] = [
    // Flared base fillet blending seamlessly into cap deck
    { y: 29.7 * MM, width: 39.2 * MM, depth: 25.8 * MM, radius: 10.6 * MM, zOffset: SPOUT_Z },
    { y: 30.4 * MM, width: 37.2 * MM, depth: 23.6 * MM, radius: 9.6 * MM, zOffset: SPOUT_Z },
    { y: 31.8 * MM, width: 35.0 * MM, depth: 21.1 * MM, radius: 8.5 * MM, zOffset: SPOUT_Z },
    { y: 34.4 * MM, width: 33.4 * MM, depth: 19.3 * MM, radius: 7.4 * MM, zOffset: SPOUT_Z },
    { y: 40.5 * MM, width: 32.2 * MM, depth: 18.0 * MM, radius: 6.6 * MM, zOffset: SPOUT_Z },
    { y: 47.4 * MM, width: 31.2 * MM, depth: 17.0 * MM, radius: 6.0 * MM, zOffset: SPOUT_Z },
    // Softly rounded upper crown rim
    { y: 49.4 * MM, width: 30.2 * MM, depth: 16.0 * MM, radius: 5.5 * MM, zOffset: SPOUT_Z },
    { y: 50.2 * MM, width: 28.4 * MM, depth: 14.3 * MM, radius: 5.0 * MM, zOffset: SPOUT_Z },
    { y: 50.25 * MM, width: 25.0 * MM, depth: 11.2 * MM, radius: 4.3 * MM, zOffset: SPOUT_Z },
    // Bezel step down into the top translucent silicone window recess
    { y: 49.6 * MM, width: 23.2 * MM, depth: 9.8 * MM, radius: 4.0 * MM, zOffset: SPOUT_Z },
    { y: 48.6 * MM, width: 22.0 * MM, depth: 8.8 * MM, radius: 3.8 * MM, zOffset: SPOUT_Z },
  ];
  const hoodOuterMesh = new THREE.Mesh(
    trackGeo(createLoftedStadiumGeometry(hoodRings, 64, false)),
    matteBlackPP
  );
  hoodOuterMesh.castShadow = true;
  hoodOuterMesh.receiveShadow = true;
  capBodyGroup.add(hoodOuterMesh);

  // Inner contoured hollow spout-pocket cavity visible on the underside of the flipped cap (`image_7c4980b9.png`!)
  const hoodInnerRings: LoftRingSpec[] = [
    { y: 26.85 * MM, width: 33.0 * MM, depth: 19.6 * MM, radius: 8.2 * MM, zOffset: SPOUT_Z },
    { y: 28.2 * MM, width: 29.8 * MM, depth: 16.4 * MM, radius: 7.0 * MM, zOffset: SPOUT_Z },
    { y: 31.5 * MM, width: 26.8 * MM, depth: 13.8 * MM, radius: 6.2 * MM, zOffset: SPOUT_Z },
    { y: 38.0 * MM, width: 25.2 * MM, depth: 12.2 * MM, radius: 5.6 * MM, zOffset: SPOUT_Z },
    { y: 41.8 * MM, width: 23.6 * MM, depth: 10.6 * MM, radius: 5.0 * MM, zOffset: SPOUT_Z },
  ];
  const hoodInnerMesh = new THREE.Mesh(
    trackGeo(createLoftedStadiumGeometry(hoodInnerRings, 64, true)),
    satinSpoutPP
  );
  hoodInnerMesh.receiveShadow = true;
  capBodyGroup.add(hoodInnerMesh);

  // 8F. Through-Molded Milky Translucent Silicone Spout Seal Plug (Top Window + Underside Gasket!)
  // Top milky stadium cushion visible on crown (`image_928d6a09.png` & `image_6f6fe9c1.png`)
  const topPlugShape = createStadiumShape(21.6 * MM, 8.6 * MM, 3.9 * MM);
  const topPlugGeo = trackGeo(
    new THREE.ExtrudeGeometry(topPlugShape, {
      depth: 1.0 * MM,
      bevelEnabled: true,
      bevelThickness: 0.55 * MM,
      bevelSize: 0.45 * MM,
      bevelSegments: 8,
      curveSegments: 40,
    })
  );
  topPlugGeo.rotateX(-Math.PI * 0.5);
  topPlugGeo.translate(0, 48.65 * MM, SPOUT_Z);
  const topPlugMesh = new THREE.Mesh(topPlugGeo, siliconeSealMat);
  topPlugMesh.receiveShadow = true;
  capBodyGroup.add(topPlugMesh);

  // Underside milky translucent spout sealing gasket seated deep inside the open cap pocket (`image_7c4980b9.png`!)
  const innerGasketShape = createStadiumShape(22.4 * MM, 9.8 * MM, 4.4 * MM);
  const innerGasketGeo = trackGeo(
    new THREE.ExtrudeGeometry(innerGasketShape, {
      depth: 2.2 * MM,
      bevelEnabled: true,
      bevelThickness: 0.45 * MM,
      bevelSize: 0.4 * MM,
      bevelSegments: 6,
      curveSegments: 40,
    })
  );
  innerGasketGeo.rotateX(-Math.PI * 0.5);
  innerGasketGeo.translate(0, 39.4 * MM, SPOUT_Z);
  const innerGasketMesh = new THREE.Mesh(innerGasketGeo, siliconeSealMat);
  capBodyGroup.add(innerGasketMesh);

  // 8G. Underside Circular Air-Vent Seal Boss ("A-1" Molded Stud aligned at z = VENT_Z!)
  const a1StudGroup = new THREE.Group();
  a1StudGroup.position.set(0, 26.85 * MM, VENT_Z);
  capBodyGroup.add(a1StudGroup);

  const a1RingGeo = trackGeo(new THREE.CylinderGeometry(3.85 * MM, 4.15 * MM, 1.85 * MM, 32));
  const a1RingMesh = new THREE.Mesh(a1RingGeo, matteBlackPP);
  a1RingMesh.position.y = -0.9 * MM;
  a1StudGroup.add(a1RingMesh);

  // Stamped "A-1" flat underside disc
  const a1FaceGeo = trackGeo(new THREE.CircleGeometry(3.55 * MM, 32));
  a1FaceGeo.rotateX(Math.PI * 0.5);
  const a1FaceMesh = new THREE.Mesh(a1FaceGeo, a1StampMat);
  a1FaceMesh.position.y = -1.84 * MM;
  a1StudGroup.add(a1FaceMesh);

  // =========================================================================
  // 9. SWINGING CARRY HANDLE WITH BRUSHED STAINLESS STEEL PIVOT BUTTONS
  // =========================================================================
  const HANDLE_PIVOT_Y = 14.5 * MM;
  const handlePivotGroup = new THREE.Group();
  handlePivotGroup.name = 'CarryHandlePivot';
  handlePivotGroup.position.set(0, HANDLE_PIVOT_Y, 0);
  root.add(handlePivotGroup);

  // Main swept ergonomic U-arch bail strap
  const handleBailMesh = new THREE.Mesh(trackGeo(createHandleBailGeometry()), matteBlackPP);
  handleBailMesh.castShadow = true;
  handleBailMesh.receiveShadow = true;
  handlePivotGroup.add(handleBailMesh);

  // Left & Right Circular Pivot Hubs + Standoff Collars + Signature Keyhole Detent Slot + Brushed Stainless Steel Buttons!
  const hubOuterGeo = trackGeo(new THREE.CylinderGeometry(8.5 * MM, 8.5 * MM, 4.7 * MM, 56));
  hubOuterGeo.rotateZ(Math.PI * 0.5);

  const hubRimBevelGeo = trackGeo(new THREE.TorusGeometry(8.1 * MM, 0.58 * MM, 20, 56));
  hubRimBevelGeo.rotateY(Math.PI * 0.5);

  const standoffGeo = trackGeo(new THREE.CylinderGeometry(6.6 * MM, 6.6 * MM, 3.6 * MM, 48));
  standoffGeo.rotateZ(Math.PI * 0.5);

  // Brushed stainless steel pivot button cap (bottom-to-top outward-winding convex lathe profile!)
  const steelCapProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(5.75 * MM, 0.0),
    new THREE.Vector2(5.75 * MM, 0.45 * MM),
    new THREE.Vector2(5.60 * MM, 0.78 * MM),
    new THREE.Vector2(5.28 * MM, 1.06 * MM),
    new THREE.Vector2(4.60 * MM, 1.26 * MM),
    new THREE.Vector2(3.20 * MM, 1.33 * MM),
    new THREE.Vector2(0.001, 1.35 * MM),
  ];
  const steelCapGeo = trackGeo(new THREE.LatheGeometry(steelCapProfile, 56));

  // Signature horizontal detent keyhole notch immediately behind the stainless steel button (`image_410d3747.png`!)
  const slotGeo = trackGeo(
    createBeveledBlockGeometry(0.9 * MM, 1.35 * MM, 4.0 * MM, 0.45 * MM, 0.16 * MM, 4)
  );

  for (const side of [-1, 1] as const) {
    // Standoff pivot boss bridging cylinder wall (x = ±34.0) to handle hub (x = ±38.2)
    const standoff = new THREE.Mesh(standoffGeo, matteBlackPP);
    standoff.position.set(side * 35.2 * MM, 0, 0);
    standoff.castShadow = true;
    handlePivotGroup.add(standoff);

    // Circular handle hub body
    const hub = new THREE.Mesh(hubOuterGeo, matteBlackPP);
    hub.position.set(side * 38.2 * MM, 0, 0);
    hub.castShadow = true;
    hub.receiveShadow = true;
    handlePivotGroup.add(hub);

    // Soft filleted outer hub rim
    const hubBevel = new THREE.Mesh(hubRimBevelGeo, matteBlackPP);
    hubBevel.position.set(side * 40.35 * MM, 0, 0);
    handlePivotGroup.add(hubBevel);

    // Recessed dark ring framing the stainless steel button
    const ssRecess = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(6.05 * MM, 6.05 * MM, 0.45 * MM, 40)),
      cavityDarkMat
    );
    ssRecess.rotation.z = Math.PI * 0.5;
    ssRecess.position.set(side * 40.48 * MM, 0, 0);
    handlePivotGroup.add(ssRecess);

    // Brushed Stainless Steel Pivot Button (radial lathe sheen!)
    const ssButton = new THREE.Mesh(steelCapGeo, brushedSteelCapMat);
    ssButton.rotation.z = side === 1 ? -Math.PI * 0.5 : Math.PI * 0.5;
    ssButton.position.set(side * 40.15 * MM, 0, 0);
    ssButton.castShadow = true;
    ssButton.receiveShadow = true;
    handlePivotGroup.add(ssButton);

    // Signature horizontal detent keyhole slot directly behind the stainless disc (`image_410d3747.png`)
    const slot = new THREE.Mesh(slotGeo, cavityDarkMat);
    slot.position.set(side * 40.35 * MM, 0, -7.8 * MM);
    handlePivotGroup.add(slot);
  }

  // =========================================================================
  // 10. ARTICULATION & STATE CONTROLLERS
  // =========================================================================
  let lockFactor = 0;
  let pressFactor = 0;

  const updateButtonTransform = () => {
    // Slide UP (+2.4 mm) when locked; depress inward & rock slightly when pressed
    buttonSlideGroup.position.y = lockFactor * 2.4 * MM;
    buttonSlideGroup.position.z = -pressFactor * 2.2 * MM;
    buttonRockerPivot.rotation.x = -pressFactor * 0.14;
  };

  const setCapOpenFactor = (t: number) => {
    const clamped = Math.max(0, Math.min(1, t));
    // Opens smoothly backward around rear hinge (-X rotation lifts front +Z cap up & over -Z rear to 168°!)
    capPivotGroup.rotation.x = -clamped * THREE.MathUtils.degToRad(168);
  };

  const setHandleAngleDeg = (deg: number) => {
    const clamped = Math.max(0, Math.min(180, deg));
    // 0° = resting horizontally at rear (-Z); 90° = upright vertical carry (+Y); 180° = folded front (+Z)
    handlePivotGroup.rotation.x = THREE.MathUtils.degToRad(clamped);
  };

  const setButtonPressFactor = (t: number) => {
    pressFactor = Math.max(0, Math.min(1, t));
    updateButtonTransform();
  };

  const setButtonLockFactor = (t: number) => {
    lockFactor = Math.max(0, Math.min(1, t));
    updateButtonTransform();
  };

  const setShowStraw = (visible: boolean) => {
    strawGroup.visible = visible;
  };

  const setExplodeFactor = (t: number) => {
    const e = Math.max(0, Math.min(1, t));
    // Smoothly separate underside silicone O-ring, detachable straw port, and sipping straw for internal inspection!
    oRingGroup.position.y = -e * 12.0 * MM;
    strawPortGroup.position.y = (22.8 - e * 24.0) * MM;
    strawGroup.position.y = (12.2 - e * 44.0) * MM;
  };

  const setLogoFromImage = (img: HTMLImageElement, maxAnisotropy = 8) => {
    textures.updateCapDeckLogoFromImage(img, maxAnisotropy);
  };

  // Default closed resting pose matching `image_928d6a09.png` & `image_410d3747.png`
  setCapOpenFactor(0);
  setHandleAngleDeg(0);
  setButtonPressFactor(0);
  setButtonLockFactor(0);
  setShowStraw(false);
  setExplodeFactor(0);

  return {
    root,
    hitTargets: {
      actionButton: buttonSlideGroup,
      lidCap: capBodyGroup,
      handle: handlePivotGroup,
    },
    setCapOpenFactor,
    setHandleAngleDeg,
    setButtonPressFactor,
    setButtonLockFactor,
    setShowStraw,
    setExplodeFactor,
    setLogoFromImage,
    dispose: () => {
      for (const item of disposables) {
        item.dispose();
      }
    },
  };
}
