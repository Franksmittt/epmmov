import * as THREE from 'three';

// Pixel-exact CAD constants measured from image_75069e35.png (1.000R = 176.5px) & image_b4e4a5ad.png
export const SPOUT_OFFSET_X = 0.159;
export const HINGE_PIVOT_X = -0.708;
export const LID_DECK_Y = 5.385;
export const HINGE_PIVOT_Y = LID_DECK_Y + 0.072; // 5.457 — sits low and flush right on the lid deck rim

export interface LizzardLidMaterials {
  capMat: THREE.Material;
  collarBandMat: THREE.Material;
  steelMat: THREE.Material;
  siliconeMat: THREE.Material;
  innerCavityMat: THREE.Material;
}

export interface LizzardLidRig {
  wideLidGroup: THREE.Group;
  tetherCapPivot: THREE.Group;
  chugCapSpinGroup: THREE.Group;
  handlePivotGroup: THREE.Group;
  setHandleAngleDeg: (deg: number) => void;
  setSpoutOpenFactor: (factor: number) => void;
  setChugCapPopFactor: (factor: number) => void;
  geometries: THREE.BufferGeometry[];
}

/**
 * Subdivides a non-indexed BufferGeometry until all triangle edges are <= maxLen,
 * enabling butter-smooth 3D cylindrical elbow bends on extruded CAD profiles.
 */
function subdivideGeometryForBend(
  src: THREE.BufferGeometry,
  maxEdgeLen: number
): THREE.BufferGeometry {
  const nonIndexed = src.index ? src.toNonIndexed() : src.clone();
  const posAttr = nonIndexed.attributes.position as THREE.BufferAttribute;

  let tris: number[] = [];
  for (let i = 0; i < posAttr.count; i++) {
    tris.push(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
  }

  const maxLenSq = maxEdgeLen * maxEdgeLen;
  for (let pass = 0; pass < 4; pass++) {
    const next: number[] = [];
    let splitAny = false;

    for (let i = 0; i < tris.length; i += 9) {
      const ax = tris[i], ay = tris[i + 1], az = tris[i + 2];
      const bx = tris[i + 3], by = tris[i + 4], bz = tris[i + 5];
      const cx = tris[i + 6], cy = tris[i + 7], cz = tris[i + 8];

      const dab = (bx - ax) ** 2 + (by - ay) ** 2 + (bz - az) ** 2;
      const dbc = (cx - bx) ** 2 + (cy - by) ** 2 + (cz - bz) ** 2;
      const dca = (ax - cx) ** 2 + (ay - cy) ** 2 + (az - cz) ** 2;

      const maxD = Math.max(dab, dbc, dca);
      if (maxD <= maxLenSq) {
        next.push(ax, ay, az, bx, by, bz, cx, cy, cz);
        continue;
      }

      splitAny = true;
      if (dab >= dbc && dab >= dca) {
        const mx = (ax + bx) * 0.5, my = (ay + by) * 0.5, mz = (az + bz) * 0.5;
        next.push(ax, ay, az, mx, my, mz, cx, cy, cz);
        next.push(mx, my, mz, bx, by, bz, cx, cy, cz);
      } else if (dbc >= dab && dbc >= dca) {
        const mx = (bx + cx) * 0.5, my = (by + cy) * 0.5, mz = (bz + cz) * 0.5;
        next.push(ax, ay, az, bx, by, bz, mx, my, mz);
        next.push(ax, ay, az, mx, my, mz, cx, cy, cz);
      } else {
        const mx = (cx + ax) * 0.5, my = (cy + ay) * 0.5, mz = (cz + az) * 0.5;
        next.push(ax, ay, az, bx, by, bz, mx, my, mz);
        next.push(mx, my, mz, bx, by, bz, cx, cy, cz);
      }
    }

    tris = next;
    if (!splitAny) break;
  }

  nonIndexed.dispose();
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(tris, 3));
  return out;
}

/**
 * Builds the exact small fluted chug twist cap measured from `image_75069e35.png` & `image_b4e4a5ad.png`:
 * - Exact proportions: rBottom = 0.371, rTop = 0.348, height = 0.374
 * - 6 deep vertical rounded-U thumb-grip channels evenly spaced 60° apart
 * - Clean parallel vertical sides with semicircular rounded-U bottom stopping ~26% above collar seam
 * - Channels notch cleanly across the top outer crown into a recessed circular flat center well
 */
function createExactFlutedChugCapGeometry(): THREE.BufferGeometry {
  const height = 0.374;
  const rBottom = 0.371;
  const rTop = 0.348;
  const radialSegs = 216;
  const heightSegs = 48;

  const capWall = new THREE.CylinderGeometry(rTop, rBottom, height, radialSegs, heightSegs, true);
  capWall.translate(0, height * 0.5, 0);

  const topRings = 24;
  const topPositions: number[] = [];
  const topIndices: number[] = [];

  const wellRadius = 0.242;
  const wellDepth = 0.030;

  // Evaluates exact semicircular rounded-U channel profile (matching image_75069e35.png!)
  const evalFluteCut = (
    angle: number,
    yNorm: number
  ): { radialCut: number; topCut: number; ribLift: number } => {
    const fluteCount = 6;
    const step = (Math.PI * 2) / fluteCount;
    const phase = Math.PI / 6; // aligns two crisp vertical U-flutes across the front face like image_75069e35.png!
    const shifted = angle - phase;
    const nearest = Math.round(shifted / step) * step;
    const dTheta = Math.abs(shifted - nearest);

    // Semicircular U-bottom: horizontal arc half-width = 0.132 rad (~0.048 units), vertical radius = 0.135 in yNorm (~0.050 units)
    const halfArc = 0.132;
    const yBottomCenter = 0.35; // semicircle center Y
    const ySemiRad = 0.125; // bottom of U reaches yNorm = 0.225 cleanly above the collar seam!

    const uX = dTheta / halfArc;
    const uY = yNorm < yBottomCenter ? (yBottomCenter - yNorm) / ySemiRad : 0;
    const dist = Math.hypot(uX, uY);

    if (dist < 1.0) {
      // Crisp recessed U-channel with flat floor and clean beveled vertical walls
      const wallT = Math.min(1, (1.0 - dist) / 0.32);
      const smooth = wallT * wallT * (3 - 2 * wallT);
      return {
        radialCut: 0.034 * smooth,
        topCut: 0.024 * smooth,
        ribLift: 0,
      };
    } else if (dist < 1.32) {
      // Subtle molded framing ridge catching the crisp specular outline around the U-slot in image_75069e35.png
      const edgeT = 1 - Math.abs(dist - 1.14) / 0.18;
      return {
        radialCut: 0,
        topCut: 0,
        ribLift: 0.0045 * Math.max(0, edgeT * edgeT),
      };
    }
    return { radialCut: 0, topCut: 0, ribLift: 0 };
  };

  // Sculpt cylinder wall vertices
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

    // Smooth rounded upper crown edge
    if (yNorm > 0.87) {
      const t = (yNorm - 0.87) / 0.13;
      rMod -= 0.022 * t * t;
    }
    // Tiny clean bottom seating chamfer
    if (yNorm < 0.04) {
      const t = (0.04 - yNorm) / 0.04;
      rMod -= 0.007 * t;
    }

    const flute = evalFluteCut(angle, yNorm);
    rMod -= flute.radialCut;
    rMod += flute.ribLift;
    if (yNorm > 0.85) {
      const topBlend = (yNorm - 0.85) / 0.15;
      yMod -= flute.topCut * topBlend * topBlend;
    }

    const scale = (r + rMod) / r;
    pos.setXYZ(i, x * scale, y + yMod, z * scale);
  }
  capWall.computeVertexNormals();

  // Build top crown + recessed flat circular center well
  const rOuterTop = rTop - 0.022;
  for (let ir = 0; ir <= topRings; ir++) {
    const frac = ir / topRings;
    const rBase = frac * rOuterTop;

    for (let is = 0; is <= radialSegs; is++) {
      const angle = (is / radialSegs) * Math.PI * 2;
      const flute = evalFluteCut(angle, 1.0);

      const outerInfluence = Math.max(0, (frac - 0.68) / 0.32);
      const rActual = rBase - flute.radialCut * outerInfluence * outerInfluence;

      let yActual = height - wellDepth;
      if (rBase > wellRadius) {
        const rampT = Math.min(1, (rBase - wellRadius) / 0.030);
        const smoothRamp = rampT * rampT * (3 - 2 * rampT);
        yActual = height - wellDepth + wellDepth * smoothRamp;
        if (frac > 0.90) {
          const edgeT = (frac - 0.90) / 0.10;
          yActual -= 0.005 * edgeT * edgeT;
        }
        yActual -= flute.topCut * smoothRamp;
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
  topGeo.computeVertexNormals();

  const wallNI = capWall.toNonIndexed();
  const topNI = topGeo.toNonIndexed();
  const wPos = wallNI.attributes.position as THREE.BufferAttribute;
  const wNorm = wallNI.attributes.normal as THREE.BufferAttribute;
  const tPos = topNI.attributes.position as THREE.BufferAttribute;
  const tNorm = topNI.attributes.normal as THREE.BufferAttribute;

  const totalVerts = wPos.count + tPos.count;
  const mergedPos = new Float32Array(totalVerts * 3);
  const mergedNorm = new Float32Array(totalVerts * 3);
  mergedPos.set(wPos.array as Float32Array, 0);
  mergedPos.set(tPos.array as Float32Array, wPos.count * 3);
  mergedNorm.set(wNorm.array as Float32Array, 0);
  mergedNorm.set(tNorm.array as Float32Array, wNorm.count * 3);

  capWall.dispose();
  topGeo.dispose();
  wallNI.dispose();
  topNI.dispose();

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(mergedPos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(mergedNorm, 3));
  return merged;
}

/**
 * Builds the exact dual-window flared ergonomic carry handle calibrated to BOTH:
 * - Top orthographic view (`image_b4e4a5ad.png`)
 * - Close-hugging folded bottle side view (`image_75069e35.png` — hugs within ~0.10R of the lid & reaches down to upper shoulder!)
 */
function createDualWindowFlaredHandleGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();

  // Calibrated compact inner neck (`0.02 -> 0.25`) so folded handle hugs closely along the lid & shoulder just like image_75069e35.png!
  shape.moveTo(0.02, 0.188);
  shape.lineTo(0.26, 0.188);
  shape.bezierCurveTo(0.32, 0.188, 0.34, 0.398, 0.43, 0.398);
  shape.lineTo(0.95, 0.352);
  shape.quadraticCurveTo(1.07, 0.334, 1.095, 0.168);
  shape.quadraticCurveTo(1.112, 0.0, 1.095, -0.168);
  shape.quadraticCurveTo(1.07, -0.334, 0.95, -0.352);
  shape.lineTo(0.43, -0.398);
  shape.bezierCurveTo(0.34, -0.398, 0.32, -0.188, 0.26, -0.188);
  shape.lineTo(0.02, -0.188);
  shape.closePath();

  // Window Cutout #1: Small rounded-rectangle hinge neck cutout
  const w1 = new THREE.Path();
  const w1x0 = 0.085, w1x1 = 0.255, w1hw = 0.098, w1r = 0.040;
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

  // Window Cutout #2: Wide ergonomic trapezoidal 2-finger opening
  const w2 = new THREE.Path();
  w2.moveTo(0.48, -0.270);
  w2.lineTo(0.90, -0.232);
  w2.quadraticCurveTo(0.985, -0.222, 0.995, -0.128);
  w2.quadraticCurveTo(1.008, 0.0, 0.995, 0.128);
  w2.quadraticCurveTo(0.985, 0.222, 0.90, 0.232);
  w2.lineTo(0.48, 0.270);
  w2.quadraticCurveTo(0.418, 0.274, 0.418, 0.195);
  w2.lineTo(0.418, -0.195);
  w2.quadraticCurveTo(0.418, -0.274, 0.48, -0.270);
  w2.closePath();
  shape.holes.push(w2);

  // Sleek refined molded strap thickness (0.074 total — matches the crisp thin handle profile in image_75069e35.png!)
  const rawExtrude = new THREE.ExtrudeGeometry(shape, {
    depth: 0.044,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 3,
    curveSegments: 24,
  });
  rawExtrude.translate(0, 0, -0.022);

  const fineGeo = subdivideGeometryForBend(rawExtrude, 0.046);
  rawExtrude.dispose();

  const pos = fineGeo.attributes.position as THREE.BufferAttribute;
  const sBendStart = 0.27;
  const bendAngle = THREE.MathUtils.degToRad(38);
  const bendRadius = 0.13;
  const bendArcLen = bendRadius * bendAngle;

  for (let i = 0; i < pos.count; i++) {
    const s = pos.getX(i);
    const widthZ = pos.getY(i);
    let thickY = pos.getZ(i);

    // Molded lightening groove along outer trapezoidal rails
    const absZ = Math.abs(widthZ);
    const absT = Math.abs(thickY);
    if (absT > 0.020 && s > 0.46 && s < 0.99) {
      const railCenterZ = 0.334 - ((s - 0.44) / 0.54) * 0.044;
      const dRail = Math.abs(absZ - railCenterZ);
      if (dRail < 0.026) {
        const g = 1 - dRail / 0.026;
        thickY -= Math.sign(thickY) * 0.012 * g * g;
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

    pos.setXYZ(i, outX, outY + 0.026, widthZ);
  }

  fineGeo.computeVertexNormals();
  return fineGeo;
}

/**
 * Builds the exact tapered tethered cap arm sitting flush on the lid deck (`LID_DECK_Y`),
 * with the exact `r = 0.411` spout retaining collar measured from `image_75069e35.png`,
 * rounded-rectangle cutout window, twin outer hinge clevis ears, and 6-flute chug twist cap.
 */
function createTetheredCapArmGroup(
  materials: LizzardLidMaterials,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T
): { armGroup: THREE.Group; chugCapSpinGroup: THREE.Group } {
  const armGroup = new THREE.Group();
  armGroup.name = 'TetheredCapArmAssembly';

  // Local X offset from hinge pin (-0.708) to chug spout center (+0.159) = +0.867
  const dxSpout = SPOUT_OFFSET_X - HINGE_PIVOT_X;
  const deckRelY = LID_DECK_Y - HINGE_PIVOT_Y; // -0.072

  // 1. Flush Tapered Trapezoidal Tether Deck Plate (`thickness = 0.068`, flush on wide lid deck!)
  const armShape = new THREE.Shape();
  armShape.moveTo(0.0, 0.210);
  armShape.lineTo(dxSpout - 0.12, 0.395);
  armShape.absarc(dxSpout, 0, 0.410, Math.PI * 0.62, -Math.PI * 0.62, true);
  armShape.lineTo(0.0, -0.210);
  armShape.closePath();

  // Exact rounded-rectangle window cutout behind central hinge barrel
  const win = new THREE.Path();
  const wx0 = 0.110, wx1 = 0.385, whw = 0.142, wr = 0.048;
  win.moveTo(wx0 + wr, -whw);
  win.lineTo(wx1 - wr, -whw);
  win.quadraticCurveTo(wx1, -whw, wx1, -whw + wr);
  win.lineTo(wx1, whw - wr);
  win.quadraticCurveTo(wx1, whw, wx1 - wr, whw);
  win.lineTo(wx0 + wr, whw);
  win.quadraticCurveTo(wx0, whw, wx0, whw - wr);
  win.lineTo(wx0, -whw + wr);
  win.quadraticCurveTo(wx0, -whw, wx0 + wr, -whw);
  win.closePath();
  armShape.holes.push(win);

  // Center circular through-hole under the chug spout
  const spoutHole = new THREE.Path();
  spoutHole.absarc(dxSpout, 0, 0.298, 0, Math.PI * 2, true);
  armShape.holes.push(spoutHole);

  const armGeo = trackGeo(
    new THREE.ExtrudeGeometry(armShape, {
      depth: 0.044,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.010,
      bevelSegments: 3,
      curveSegments: 32,
    })
  );
  armGeo.rotateX(-Math.PI / 2);
  const armMesh = new THREE.Mesh(armGeo, materials.capMat);
  armMesh.position.y = deckRelY + 0.014;
  armMesh.castShadow = true;
  armMesh.receiveShadow = true;
  armGroup.add(armMesh);

  // 2. Spout Retaining Collar Ring — exact measured `r = 0.411` & height `0.155` from `image_75069e35.png`!
  const collarProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.298, deckRelY + 0.004),
    new THREE.Vector2(0.411, deckRelY + 0.004),
    new THREE.Vector2(0.411, deckRelY + 0.142),
    new THREE.Vector2(0.398, deckRelY + 0.155),
    new THREE.Vector2(0.372, deckRelY + 0.158),
    new THREE.Vector2(0.358, deckRelY + 0.144),
    new THREE.Vector2(0.358, deckRelY + 0.042),
    new THREE.Vector2(0.298, deckRelY + 0.042),
  ];
  const collarGeo = trackGeo(new THREE.LatheGeometry(collarProfile, 72));
  const collarMesh = new THREE.Mesh(collarGeo, materials.capMat);
  collarMesh.position.x = dxSpout;
  collarMesh.castShadow = true;
  collarMesh.receiveShadow = true;
  armGroup.add(collarMesh);

  // 3. Twin Outer Hinge Clevis Ears sitting low & flush at left lid edge (radius = 0.086)
  const earShape = new THREE.Shape();
  earShape.absarc(0, 0, 0.086, Math.PI * 0.12, Math.PI * 1.48, false);
  earShape.lineTo(0.135, deckRelY + 0.006);
  earShape.lineTo(0.135, deckRelY + 0.072);
  earShape.closePath();

  const pinBore = new THREE.Path();
  pinBore.absarc(0, 0, 0.036, 0, Math.PI * 2, true);
  earShape.holes.push(pinBore);

  const earGeo = trackGeo(
    new THREE.ExtrudeGeometry(earShape, {
      depth: 0.068,
      bevelEnabled: true,
      bevelThickness: 0.010,
      bevelSize: 0.008,
      bevelSegments: 3,
      curveSegments: 24,
    })
  );
  earGeo.translate(0, 0, -0.034);

  const frontEar = new THREE.Mesh(earGeo, materials.capMat);
  frontEar.position.z = 0.168;
  frontEar.castShadow = true;
  frontEar.receiveShadow = true;
  armGroup.add(frontEar);

  const backEar = new THREE.Mesh(earGeo, materials.capMat);
  backEar.position.z = -0.168;
  backEar.castShadow = true;
  backEar.receiveShadow = true;
  armGroup.add(backEar);

  // 4. Small Fluted Chug Twist Cap nested cleanly inside the `r = 0.411` retaining collar
  const chugCapSpinGroup = new THREE.Group();
  chugCapSpinGroup.name = 'ChugTwistCapSpin';
  chugCapSpinGroup.position.set(dxSpout, deckRelY + 0.155, 0);
  armGroup.add(chugCapSpinGroup);

  const flutedGeo = trackGeo(createExactFlutedChugCapGeometry());
  const flutedMesh = new THREE.Mesh(flutedGeo, materials.capMat);
  flutedMesh.castShadow = true;
  flutedMesh.receiveShadow = true;
  chugCapSpinGroup.add(flutedMesh);

  // Solid watertight inner threaded liner + bottom seating rim so flipped-open chug cap is never see-through
  const chugInnerProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.318),
    new THREE.Vector2(0.292, 0.318),
    new THREE.Vector2(0.298, 0.240),
    new THREE.Vector2(0.306, 0.160),
    new THREE.Vector2(0.298, 0.090),
    new THREE.Vector2(0.306, 0.002),
    new THREE.Vector2(0.364, 0.002), // bridges cleanly to fluted cap outer skirt (rBottom=0.371 with 0.007 chamfer)
  ];
  const chugInnerGeo = trackGeo(new THREE.LatheGeometry(chugInnerProfile, 56));
  const chugInnerMesh = new THREE.Mesh(chugInnerGeo, materials.capMat);
  chugCapSpinGroup.add(chugInnerMesh);

  const innerSealLipGeo = trackGeo(new THREE.TorusGeometry(0.242, 0.020, 14, 48));
  innerSealLipGeo.rotateX(Math.PI / 2);
  const innerSealLipMesh = new THREE.Mesh(innerSealLipGeo, materials.siliconeMat);
  innerSealLipMesh.position.y = 0.024;
  chugCapSpinGroup.add(innerSealLipMesh);

  return { armGroup, chugCapSpinGroup };
}

/**
 * Constructs the complete CAD-accurate multi-part Lizzard Chug Lid assembly calibrated
 * pixel-for-pixel to `image_75069e35.png` (side profile) & the 6 multi-angle lid shots.
 */
export function createExactLizzardLid(materials: LizzardLidMaterials): LizzardLidRig {
  const geometries: THREE.BufferGeometry[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  const wideLidGroup = new THREE.Group();
  wideLidGroup.name = 'WideMouthLidAssembly';

  // --- PART A: Watertight Wide-Mouth Lid Interior (Ceiling + Female Threads) & Flush Lower Skirt (`y = 4.844 -> 4.988`) ---
  // Starts at center interior ceiling (0, 5.332) -> descends down female-threaded inner bore -> crosses solid bottom lip
  // at y = 4.844 (seated DEAD FLUSH on metal neck flange with ZERO white gap!) -> climbs exterior lower cushion roll!
  const lidLowerProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 5.332),   // solid watertight interior ceiling (faces -Y when viewed from below)
    new THREE.Vector2(0.662, 5.332), // inner ceiling perimeter
    new THREE.Vector2(0.678, 5.265), // upper gasket seat
    new THREE.Vector2(0.680, 5.190),
    new THREE.Vector2(0.664, 5.160), // molded female thread ridge #1
    new THREE.Vector2(0.680, 5.130),
    new THREE.Vector2(0.680, 5.060),
    new THREE.Vector2(0.664, 5.030), // molded female thread ridge #2
    new THREE.Vector2(0.680, 5.000),
    new THREE.Vector2(0.680, 4.930),
    new THREE.Vector2(0.668, 4.900), // molded female thread ridge #3
    new THREE.Vector2(0.682, 4.872),
    new THREE.Vector2(0.686, 4.844), // inner corner of bottom seating rim
    new THREE.Vector2(0.738, 4.844), // crisp solid bottom seating face flush on flask collar (zero gap!)
    new THREE.Vector2(0.752, 4.864),
    new THREE.Vector2(0.765, 4.896),
    new THREE.Vector2(0.772, 4.936), // full rounded lower cushion bulge flush with LIZZARD band width!
    new THREE.Vector2(0.770, 4.962),
    new THREE.Vector2(0.758, 4.976), // subtle recessed horizontal groove line below LIZZARD rail
    new THREE.Vector2(0.771, 4.988),
  ];
  const lidLowerGeo = trackGeo(new THREE.LatheGeometry(lidLowerProfile, 96));
  const lidLowerMesh = new THREE.Mesh(lidLowerGeo, materials.capMat);
  lidLowerMesh.castShadow = true;
  lidLowerMesh.receiveShadow = true;
  wideLidGroup.add(lidLowerMesh);

  // --- PART B: Embossed `LIZZARD ≡` Hero Brand Band (`y = 4.988 -> 5.246`, `r = 0.771`) ---
  const bandHeight = 5.246 - 4.988;
  const bandGeo = trackGeo(new THREE.CylinderGeometry(0.771, 0.771, bandHeight, 128, 1, true));
  bandGeo.translate(0, 4.988 + bandHeight * 0.5, 0);
  const bandMesh = new THREE.Mesh(bandGeo, materials.collarBandMat);
  bandMesh.rotation.y = -Math.PI * 2 * 0.1625;
  bandMesh.castShadow = true;
  bandMesh.receiveShadow = true;
  wideLidGroup.add(bandMesh);

  // --- PART C: Wide Lid Smooth Rounded Crown Shoulder & Flat Top Deck (`y = 5.246 -> 5.385`) ---
  const lidTopProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.771, 5.246),
    new THREE.Vector2(0.771, 5.288), // full-width smooth upper brow right above LIZZARD rail (seen clearly in image_75069e35.png!)
    new THREE.Vector2(0.764, 5.324),
    new THREE.Vector2(0.742, 5.356),
    new THREE.Vector2(0.700, 5.378),
    new THREE.Vector2(0.630, 5.384),
    new THREE.Vector2(0.0, LID_DECK_Y),
  ];
  const lidTopGeo = trackGeo(new THREE.LatheGeometry(lidTopProfile, 96));
  const lidTopMesh = new THREE.Mesh(lidTopGeo, materials.capMat);
  lidTopMesh.castShadow = true;
  lidTopMesh.receiveShadow = true;
  wideLidGroup.add(lidTopMesh);

  // Internal matte silicone sealing gasket nestled cleanly inside upper interior seat of the wide-mouth lid
  const gasketGeo = trackGeo(new THREE.TorusGeometry(0.650, 0.028, 16, 64));
  gasketGeo.rotateX(Math.PI / 2);
  const gasketMesh = new THREE.Mesh(gasketGeo, materials.siliconeMat);
  gasketMesh.position.y = 5.285;
  wideLidGroup.add(gasketMesh);

  // --- PART D: Clean Cylindrical Drink Spout (`x = +0.159`, revealed when tethered chug cap flips open!) ---
  const spoutProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.305, 5.380),
    new THREE.Vector2(0.268, 5.415),
    new THREE.Vector2(0.256, 5.465),
    new THREE.Vector2(0.254, 5.720),
    new THREE.Vector2(0.240, 5.740),
    new THREE.Vector2(0.214, 5.740),
    new THREE.Vector2(0.202, 5.720),
    new THREE.Vector2(0.202, 5.400),
  ];
  const spoutGeo = trackGeo(new THREE.LatheGeometry(spoutProfile, 72));
  const spoutMesh = new THREE.Mesh(spoutGeo, materials.capMat);
  spoutMesh.position.x = SPOUT_OFFSET_X;
  spoutMesh.castShadow = true;
  spoutMesh.receiveShadow = true;
  wideLidGroup.add(spoutMesh);

  const spoutBoreGeo = trackGeo(new THREE.CircleGeometry(0.202, 48));
  spoutBoreGeo.rotateX(-Math.PI / 2);
  const spoutBoreMesh = new THREE.Mesh(spoutBoreGeo, materials.innerCavityMat);
  spoutBoreMesh.position.set(SPOUT_OFFSET_X, 5.45, 0);
  wideLidGroup.add(spoutBoreMesh);

  // --- PART E: Fixed Central Hinge Knuckle Barrel (part of Wide Lid, sits low & flush at left lid rim!) ---
  const barrelShape = new THREE.Shape();
  barrelShape.absarc(HINGE_PIVOT_X, HINGE_PIVOT_Y, 0.084, -Math.PI * 0.25, Math.PI * 1.25, false);
  barrelShape.lineTo(HINGE_PIVOT_X - 0.04, 5.34);
  barrelShape.lineTo(HINGE_PIVOT_X + 0.12, 5.34);
  barrelShape.closePath();

  const barrelPinHole = new THREE.Path();
  barrelPinHole.absarc(HINGE_PIVOT_X, HINGE_PIVOT_Y, 0.036, 0, Math.PI * 2, true);
  barrelShape.holes.push(barrelPinHole);

  const barrelGeo = trackGeo(
    new THREE.ExtrudeGeometry(barrelShape, {
      depth: 0.236,
      bevelEnabled: true,
      bevelThickness: 0.009,
      bevelSize: 0.007,
      bevelSegments: 3,
      curveSegments: 24,
    })
  );
  barrelGeo.translate(0, 0, -0.118);
  const barrelMesh = new THREE.Mesh(barrelGeo, materials.capMat);
  barrelMesh.castShadow = true;
  barrelMesh.receiveShadow = true;
  wideLidGroup.add(barrelMesh);

  // --- PART F: Brushed 304 Stainless-Steel Cylindrical Pivot Pin ---
  const pinGeo = trackGeo(new THREE.CylinderGeometry(0.034, 0.034, 0.432, 24));
  pinGeo.rotateX(Math.PI / 2);
  const pinMesh = new THREE.Mesh(pinGeo, materials.steelMat);
  pinMesh.position.set(HINGE_PIVOT_X, HINGE_PIVOT_Y, 0);
  pinMesh.castShadow = true;
  wideLidGroup.add(pinMesh);

  // --- PART G: Hinged Tethered Cap Arm + Small Fluted Chug Cap ---
  const tetherCapPivot = new THREE.Group();
  tetherCapPivot.name = 'TetheredCapHingePivot';
  tetherCapPivot.position.set(HINGE_PIVOT_X, HINGE_PIVOT_Y, 0);
  wideLidGroup.add(tetherCapPivot);

  const { armGroup, chugCapSpinGroup } = createTetheredCapArmGroup(materials, trackGeo);
  tetherCapPivot.add(armGroup);

  // --- PART H: Articulated Dual-Window Flared Ergonomic Carry Handle ---
  const handlePivotGroup = new THREE.Group();
  handlePivotGroup.name = 'CarryHandlePivot';
  handlePivotGroup.position.set(HINGE_PIVOT_X, HINGE_PIVOT_Y, 0);
  wideLidGroup.add(handlePivotGroup);

  const handleGeo = trackGeo(createDualWindowFlaredHandleGeometry());
  const handleMesh = new THREE.Mesh(handleGeo, materials.capMat);
  handleMesh.castShadow = true;
  handleMesh.receiveShadow = true;
  handlePivotGroup.add(handleMesh);

  const hEarGeo = trackGeo(new THREE.CylinderGeometry(0.062, 0.062, 0.052, 20));
  hEarGeo.rotateX(Math.PI / 2);
  const hEarFront = new THREE.Mesh(hEarGeo, materials.capMat);
  hEarFront.position.set(-0.01, 0.012, 0.140);
  handlePivotGroup.add(hEarFront);
  const hEarBack = new THREE.Mesh(hEarGeo, materials.capMat);
  hEarBack.position.set(-0.01, 0.012, -0.140);
  handlePivotGroup.add(hEarBack);

  // --- Mechanical Articulation ---
  // 0° = closely folded against lid & shoulder (hugs at ~8° off vertical, exact match to image_75069e35.png!)
  // 52° = neck horizontal, loop angled 38° down (exact 6 lid studio photos!)
  const setHandleAngleDeg = (deg: number) => {
    const clamped = Math.max(0, Math.min(150, deg));
    const pivotDeg = 46 - clamped;
    handlePivotGroup.rotation.z = THREE.MathUtils.degToRad(pivotDeg);
  };

  const capRestY = LID_DECK_Y - HINGE_PIVOT_Y + 0.155;
  const setSpoutOpenFactor = (factor: number) => {
    const f = Math.max(0, Math.min(1, factor));
    const unscrewT = Math.min(1, f / 0.26);
    const unscrewEase = unscrewT * unscrewT * (3 - 2 * unscrewT);
    chugCapSpinGroup.rotation.y = unscrewEase * Math.PI * 2.0;
    chugCapSpinGroup.position.y = capRestY + unscrewEase * 0.045;

    const swingT = Math.max(0, Math.min(1, (f - 0.16) / 0.84));
    const swingEase = swingT * swingT * (3 - 2 * swingT);
    tetherCapPivot.rotation.z = THREE.MathUtils.degToRad(swingEase * 126);
  };

  const setChugCapPopFactor = (factor: number) => {
    const f = Math.max(0, Math.min(1, factor));
    const ease = f * f * (3 - 2 * f);
    tetherCapPivot.rotation.z = 0;
    chugCapSpinGroup.rotation.y = ease * Math.PI * 2.0;
    chugCapSpinGroup.position.y = capRestY + ease * 0.96;
  };

  return {
    wideLidGroup,
    tetherCapPivot,
    chugCapSpinGroup,
    handlePivotGroup,
    setHandleAngleDeg,
    setSpoutOpenFactor,
    setChugCapPopFactor,
    geometries,
  };
}
