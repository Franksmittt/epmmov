import * as THREE from 'three';

export interface OctopusSkinTextures {
  albedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates seamless procedural cephalopod wet-skin textures:
 * - U [0..1] wraps circumference: u ≈ 0 or 1 is pale ventral sucker-side, u ≈ 0.5 is dark dorsal ridge.
 * - V [0..1] runs from thick proximal base (0) to fine whip tip (1).
 */
function createOctopusSkinTextures(maxAnisotropy: number): OctopusSkinTextures {
  const size = 512;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  // Deterministic pseudo-random helper
  let seed = 0x51a7b3d9;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  // 1. Base Albedo: pale pearl-sage ventral (edges u=0 & u=1) -> deep wet slate-olive dorsal (center u=0.5)
  const baseGrad = aCtx.createLinearGradient(0, 0, size, 0);
  baseGrad.addColorStop(0.0, '#9ba6a1');
  baseGrad.addColorStop(0.14, '#7d8a85');
  baseGrad.addColorStop(0.28, '#3f4c49');
  baseGrad.addColorStop(0.42, '#242e2d');
  baseGrad.addColorStop(0.50, '#1c2424');
  baseGrad.addColorStop(0.58, '#242e2d');
  baseGrad.addColorStop(0.72, '#3f4c49');
  baseGrad.addColorStop(0.86, '#7d8a85');
  baseGrad.addColorStop(1.0, '#9ba6a1');
  aCtx.fillStyle = baseGrad;
  aCtx.fillRect(0, 0, size, size);

  // Neutral mid-grey bump + glossy wet base roughness
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#424242';
  rCtx.fillRect(0, 0, size, size);

  // 2. Organic muscular transverse skin folds & faint longitudinal muscle bands
  for (let y = 0; y < size; y += 3) {
    const wave = Math.sin((y / size) * Math.PI * 38) * 0.5 + 0.5;
    bCtx.fillStyle = `rgba(${Math.round(118 + wave * 24)}, ${Math.round(118 + wave * 24)}, ${Math.round(118 + wave * 24)}, 0.25)`;
    bCtx.fillRect(0, y, size, 2);
  }

  // 3. Chromatophore organic mottled blotches & dermal papillae (concentrated on dorsal flank u = 0.2..0.8)
  for (let i = 0; i < 650; i++) {
    const u = 0.16 + rand() * 0.68;
    const v = rand();
    const cx = u * size;
    const cy = v * size;
    const rx = 4 + rand() * 18;
    const ry = 3 + rand() * 12;
    const dorsalWeight = Math.sin(((u - 0.16) / 0.68) * Math.PI);

    const isDarkSpot = rand() > 0.36;
    const alpha = (0.08 + rand() * 0.22) * (0.35 + 0.65 * dorsalWeight);

    const g = aCtx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry));
    if (isDarkSpot) {
      g.addColorStop(0, `rgba(14, 19, 20, ${alpha.toFixed(3)})`);
      g.addColorStop(1, 'rgba(14, 19, 20, 0)');
    } else {
      g.addColorStop(0, `rgba(116, 132, 126, ${(alpha * 0.85).toFixed(3)})`);
      g.addColorStop(1, 'rgba(116, 132, 126, 0)');
    }
    aCtx.fillStyle = g;
    aCtx.beginPath();
    aCtx.ellipse(cx, cy, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    aCtx.fill();

    // Subtle dermal papillae bumps
    if (rand() > 0.45) {
      const br = 2 + rand() * 6;
      const bg = bCtx.createRadialGradient(cx, cy, 0, cx, cy, br);
      bg.addColorStop(0, 'rgba(220, 220, 220, 0.38)');
      bg.addColorStop(0.6, 'rgba(140, 140, 140, 0.14)');
      bg.addColorStop(1, 'rgba(128, 128, 128, 0)');
      bCtx.fillStyle = bg;
      bCtx.beginPath();
      bCtx.arc(cx, cy, br, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  // 4. Fine wet micro-grain pores & glossy moisture patches across full skin
  for (let i = 0; i < 1800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 0.8 + rand() * 2.4;
    const shade = rand() > 0.5 ? 180 : 88;
    bCtx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, 0.22)`;
    bCtx.beginPath();
    bCtx.arc(x, y, rad, 0, Math.PI * 2);
    bCtx.fill();

    // Wet specular variation on roughness map (darker = wetter/glossier)
    if (i % 3 === 0) {
      const rv = Math.round(36 + rand() * 58);
      rCtx.fillStyle = `rgba(${rv}, ${rv}, ${rv}, 0.28)`;
      rCtx.beginPath();
      rCtx.arc(x, y, rad * 3.5, 0, Math.PI * 2);
      rCtx.fill();
    }
  }

  const albedo = new THREE.CanvasTexture(albedoCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.ClampToEdgeWrapping;
  albedo.anisotropy = maxAnisotropy;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.ClampToEdgeWrapping;
  bump.anisotropy = maxAnisotropy;

  const roughness = new THREE.CanvasTexture(roughCanvas);
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.ClampToEdgeWrapping;
  roughness.anisotropy = maxAnisotropy;

  return {
    albedo,
    bump,
    roughness,
    dispose: () => {
      albedo.dispose();
      bump.dispose();
      roughness.dispose();
    },
  };
}

/**
 * Builds a single high-detail 3D fleshy concave suction cup LatheGeometry with baked vertex colors:
 * - Pale wet fleshy stalk & thick rolled outer rim (#c9d3cf)
 * - Soft recessed grey inner slope (#677370)
 * - Deep shadowy central suction pit (#101616)
 * Cup sits at local y=0 (attachment base) and opens upward along +Y.
 */
function createSuctionCupGeometry(): THREE.LatheGeometry {
  // Profile from stalk base -> flaring fleshy rim -> rolled lip -> deep concave inner bowl -> center pit
  const rawPts: Array<{ r: number; y: number; shade: [number, number, number] }> = [
    { r: 0.44, y: -0.14, shade: [0.58, 0.63, 0.61] }, // embedded slightly into tentacle belly
    { r: 0.56, y: 0.04, shade: [0.68, 0.73, 0.71] },  // muscular stalk waist
    { r: 0.88, y: 0.22, shade: [0.78, 0.83, 0.81] },  // outer flared cup belly
    { r: 1.00, y: 0.40, shade: [0.85, 0.89, 0.87] },  // widest rolled wet lip
    { r: 0.94, y: 0.54, shade: [0.89, 0.93, 0.91] },  // specular outer rim crest
    { r: 0.75, y: 0.56, shade: [0.80, 0.85, 0.83] },  // inner rim crest
    { r: 0.58, y: 0.46, shade: [0.52, 0.58, 0.56] },  // concave funnel wall
    { r: 0.42, y: 0.30, shade: [0.22, 0.27, 0.26] },  // deep recessed collar
    { r: 0.22, y: 0.20, shade: [0.10, 0.14, 0.14] },  // suction cavity floor
    { r: 0.001, y: 0.18, shade: [0.07, 0.10, 0.10] }, // pit center
  ];

  const v2 = rawPts.map((p) => new THREE.Vector2(p.r, p.y));
  const segs = 18;
  const geo = new THREE.LatheGeometry(v2, segs);

  // Assign smooth vertex colors matching the radial profile index (LatheGeometry loops ring by ring!)
  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(posAttr.count * 3);
  const profileLen = rawPts.length;

  for (let i = 0; i < posAttr.count; i++) {
    const pIdx = i % profileLen;
    const c = rawPts[pIdx].shade;
    colors[i * 3] = c[0];
    colors[i * 3 + 1] = c[1];
    colors[i * 3 + 2] = c[2];
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/** Smooth 0..1 helper */
function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
function smoothstep(e0: number, e1: number, x: number): number {
  const u = clamp01((x - e0) / Math.max(0.0001, e1 - e0));
  return u * u * (3 - 2 * u);
}
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

interface TentacleSpec {
  name: string;
  baseRadius: number;
  tipRadius: number;
  suckerCount: number;
  suckerStartV: number;
  suckerEndV: number;
  /** Direction bias for ventral sucker orientation (in world space, blended smoothly along the curve) */
  evaluatePoint: (
    v: number,
    tSec: number,
    squeeze: number,
    outPos: THREE.Vector3,
    outVentralBias: THREE.Vector3
  ) => void;
}

interface DripAnchor {
  /** Which tentacle index (0..7), or -1 for bottle bottom rim */
  tentacleIndex: number;
  /** Parametric v along tentacle (or angle around bottle rim when tentacleIndex === -1) */
  param: number;
  /** Phase offset 0..1 */
  phaseOffset: number;
  /** Cycle duration in seconds */
  cycleSec: number;
  /** Max length of hanging liquid filament */
  maxLength: number;
  /** Thickness multiplier */
  thickness: number;
  /** Only active when dripIntensity exceeds this threshold */
  threshold: number;
}

export interface LizzardOctopusRig {
  root: THREE.Group;
  update: (
    tSec: number,
    squeezeFactor: number,
    dripIntensity: number,
    envBrightness: number
  ) => void;
  dispose: () => void;
}

const TUBULAR_SEGS = 60;
const RADIAL_SEGS = 16;

/**
 * Helper: places a point cleanly wrapped around the bottle's cylindrical surface (R = 1.00)
 * at azimuth `theta` (0 = +Z front facing camera, +PI/2 = +X right, -PI/2 = -X left) and height `y`,
 * adding `radialOffset` so the tentacle presses flush without clipping inside the Matte Black wall!
 */
function setCylindricalPoint(
  theta: number,
  y: number,
  radius: number,
  out: THREE.Vector3
): void {
  out.set(Math.sin(theta) * radius, y, Math.cos(theta) * radius);
}

/**
 * Builds the 8-tentacle organic procedural octopus rig + ~480 staggered double-row 3D suction cups +
 * 28 animated glistening wet water drip strands & falling teardrop beads.
 * Coordinates are in the bottle's local frame (grounded at y = 0, center of barrel at y = 2.4, top lid at y = 6.04, R = 1.00).
 */
export function createLizzardOctopusRig(maxAnisotropy: number): LizzardOctopusRig {
  const root = new THREE.Group();
  root.name = 'OctopusTentacleRig';

  const skinTextures = createOctopusSkinTextures(maxAnisotropy);
  const disposables: Array<{ dispose: () => void }> = [];

  // 1. Wet organic cephalopod skin material (high clearcoat wet sheen + micro-papillae bump)
  const skinMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#dfe8e5'),
    map: skinTextures.albedo,
    bumpMap: skinTextures.bump,
    bumpScale: 0.024,
    roughnessMap: skinTextures.roughness,
    roughness: 0.25,
    metalness: 0.04,
    ior: 1.44,
    specularIntensity: 0.95,
    clearcoat: 1.0,
    clearcoatRoughness: 0.075,
    sheen: 0.16,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color('#8ea5a0'),
    envMapIntensity: 1.25,
  });
  disposables.push(skinMat);

  // 2. Concave wet suction cup material (vertex colors give pale wet rim + dark hollow pit!)
  const suckerMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    vertexColors: true,
    roughness: 0.22,
    metalness: 0.03,
    ior: 1.44,
    specularIntensity: 1.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.35,
  });
  disposables.push(suckerMat);

  // 3. Crystalline glossy water drip filament + falling teardrop material
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#e4f0fa'),
    metalness: 0.06,
    roughness: 0.025,
    ior: 1.333,
    specularIntensity: 1.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.015,
    transparent: true,
    opacity: 0.80,
    envMapIntensity: 2.5,
    depthWrite: false,
  });
  disposables.push(waterMat);

  // --- Define the 8 Anatomically Choreographed Tentacles around the Lizzard Flask ---
  // Note: Bottle cylinder is R = 1.00 for y = 0.13..4.20, shoulder tapers 4.20..4.84, lid sits 4.84..6.04.
  const tentacleSpecs: TentacleSpec[] = [
    // T0: HERO FOREGROUND DIAGONAL EMBRACE (Upper-Right behind shoulder -> sweeps across mid-front belly -> wraps lower-left -> whip tip!)
    {
      name: 'HeroDiagonalWrap',
      baseRadius: 0.34,
      tipRadius: 0.035,
      suckerCount: 72,
      suckerStartV: 0.05,
      suckerEndV: 0.95,
      evaluatePoint: (v, tSec, squeeze, outPos, outVentral) => {
        const breathe = Math.sin(tSec * 0.85 - v * 3.8) * 0.065;
        const slither = Math.sin(tSec * 0.42 + v * 2.1) * 0.055;
        // Phase-driven coil tightening: slides slightly lower & tighter as squeeze rises (0 -> 1)
        const startTheta = 2.45; // behind upper-right
        const endTheta = -2.25 - squeeze * 0.35; // wraps across front (+0) to back-left!
        const theta = lerp(startTheta, endTheta, Math.pow(v, 0.92)) + slither * 0.4;

        // Radius: pulls in from mantle behind flask -> hugs flask R=1.00 + tentacleR*0.86 across front -> curls slightly out at tip!
        const localR = 0.34 * Math.pow(1 - v, 0.72) + 0.035;
        const contactR = 1.00 + localR * 0.86;
        const detachBack = smoothstep(0.24, 0.0, v) * 0.85;
        const curlTip = smoothstep(0.76, 1.0, v) * (0.48 + Math.sin(tSec * 1.1) * 0.12);
        const radius = contactR + detachBack + curlTip - squeeze * 0.03 * (1 - detachBack);

        // Height: emerges high behind right shoulder (y=4.95) -> sweeps down across front chest (y=3.3 -> 2.1) -> curls down/left (y=1.1)
        const baseY = lerp(5.15, 0.75, Math.pow(v, 0.88)) - squeeze * 0.28 * Math.sin(v * Math.PI);
        const y = baseY + breathe * 1.4 - curlTip * 0.7;

        setCylindricalPoint(theta, y, radius, outPos);

        // Ventral suckers: roll smoothly outward-downward across the front so giant double-row suckers face camera cleanly!
        outVentral.set(
          Math.sin(theta) * 0.55 - 0.15,
          -0.68 - 0.18 * Math.sin(v * Math.PI),
          Math.cos(theta) * 0.75 + 0.45
        ).normalize();
      },
    },

    // T1: HERO LOWER FOREGROUND CRADLE (Mid-Left behind -> swings right across lower barrel -> curls up/out right flank!)
    {
      name: 'HeroLowerCradle',
      baseRadius: 0.33,
      tipRadius: 0.035,
      suckerCount: 70,
      suckerStartV: 0.06,
      suckerEndV: 0.94,
      evaluatePoint: (v, tSec, squeeze, outPos, outVentral) => {
        const breathe = Math.sin(tSec * 0.78 + 1.4 - v * 4.2) * 0.06;
        // Wraps from behind-left (-2.55) across lower front (0) to right flank (+2.05) and flares tip!
        const startTheta = -2.55;
        const endTheta = 1.92 + squeeze * 0.32;
        const theta = lerp(startTheta, endTheta, Math.pow(v, 0.95));

        const localR = 0.33 * Math.pow(1 - v, 0.74) + 0.035;
        const contactR = 1.00 + localR * 0.88;
        const detachBack = smoothstep(0.22, 0.0, v) * 0.92;
        const tipFlare = smoothstep(0.74, 1.0, v) * (0.58 + Math.cos(tSec * 0.95) * 0.1);
        const radius = contactR + detachBack + tipFlare;

        // Sweeps from mid-left (y=3.15) down across lower barrel (y=1.65 -> 1.25) and curls subtly upward on right!
        const cradleDip = Math.sin(v * Math.PI) * 0.52;
        const y = lerp(3.25, 1.55 + squeeze * 0.32, v) - cradleDip + breathe * 1.2 + tipFlare * 0.55;

        setCylindricalPoint(theta, y, radius, outPos);

        // Suckers rolled forward/upward along the front cradle so double rows pop with crisp rim light
        outVentral.set(
          Math.sin(theta) * 0.45,
          -0.42 + 0.55 * smoothstep(0.35, 0.85, v),
          Math.cos(theta) * 0.82 + 0.45
        ).normalize();
      },
    },

    // T2: BASE UNDER-HOOK COIL (Wraps right beneath & around the matte black bottom fillet y = -0.15..0.55!)
    {
      name: 'BaseAnchorCoil',
      baseRadius: 0.29,
      tipRadius: 0.032,
      suckerCount: 58,
      suckerStartV: 0.08,
      suckerEndV: 0.94,
      evaluatePoint: (v, tSec, squeeze, outPos, outVentral) => {
        const sway = Math.sin(tSec * 0.68 + 2.5 - v * 3.4) * 0.055;
        const theta = lerp(2.75, -1.65 - squeeze * 0.25, v);
        const localR = 0.29 * Math.pow(1 - v, 0.75) + 0.032;
        const detachBack = smoothstep(0.2, 0.0, v) * 0.75;
        const tipTail = smoothstep(0.75, 1.0, v) * 0.85;
        const radius = 0.96 + localR * 0.88 + detachBack + tipTail;

        // Dips cleanly below the bottom rim (y = -0.05) then curls downward-left out of frame
        const y = lerp(1.25, -0.35, Math.pow(v, 0.82)) - Math.sin(v * Math.PI) * 0.32 - tipTail * 0.9 + sway;
        setCylindricalPoint(theta, y, radius, outPos);

        outVentral.set(
          Math.sin(theta) * 0.4,
          0.35 - 0.55 * v,
          Math.cos(theta) * 0.85 + 0.38
        ).normalize();
      },
    },

    // T3: UPPER-LEFT CROWN ARCH (Thick muscular arm rising high behind left shoulder, giant forward suckers!)
    {
      name: 'UpperLeftCrown',
      baseRadius: 0.40,
      tipRadius: 0.07,
      suckerCount: 56,
      suckerStartV: 0.05,
      suckerEndV: 0.95,
      evaluatePoint: (v, tSec, squeeze, outPos, outVentral) => {
        const wave = Math.sin(tSec * 0.62 - v * 2.8) * 0.14;
        const curl = Math.cos(tSec * 0.48 + v * 2.2) * 0.08;
        const x = lerp(-0.32, -1.92, Math.pow(v, 0.84)) - Math.sin(v * Math.PI) * 0.36 + wave;
        const y = lerp(3.45, 8.65, v) + curl * 0.6;
        const z = lerp(-1.38, -0.78 + squeeze * 0.18, Math.sin(v * Math.PI * 0.78)) - v * 0.25;
        outPos.set(x, y, z);

        // Ventral suckers facing almost directly toward the viewer (+Z) and slightly right toward flask!
        outVentral.set(0.32, -0.14, 0.94).normalize();
      },
    },

    // T4: UPPER-RIGHT CROWN ARCH (Thick muscular arm sweeping behind top-right, curving gracefully outward!)
    {
      name: 'UpperRightCrown',
      baseRadius: 0.42,
      tipRadius: 0.075,
      suckerCount: 56,
      suckerStartV: 0.05,
      suckerEndV: 0.95,
      evaluatePoint: (v, tSec, squeeze, outPos, outVentral) => {
        const wave = Math.sin(tSec * 0.58 + 1.1 - v * 2.9) * 0.15;
        const x = lerp(0.38, 2.05, Math.pow(v, 0.82)) + Math.sin(v * Math.PI) * 0.38 + wave;
        const y = lerp(3.60, 8.75, v) + Math.cos(tSec * 0.52 + v * 2.0) * 0.07;
        const z = lerp(-1.42, -0.72 + squeeze * 0.20, Math.sin(v * Math.PI * 0.82)) - v * 0.22;
        outPos.set(x, y, z);

        // Suckers angled forward (+Z) & slightly left toward center!
        outVentral.set(-0.34, -0.15, 0.93).normalize();
      },
    },

    // T5: UPPER-CENTER LOOMING CROWN (Towers right behind the chug lid — iconic in the Phase 3 overhead eclipse!)
    {
      name: 'UpperCenterLoom',
      baseRadius: 0.44,
      tipRadius: 0.08,
      suckerCount: 54,
      suckerStartV: 0.04,
      suckerEndV: 0.94,
      evaluatePoint: (v, tSec, squeeze, outPos, outVentral) => {
        const wave = Math.sin(tSec * 0.52 + 2.2 - v * 2.4) * 0.13;
        const x = lerp(0.08, -0.68, v) + Math.sin(v * Math.PI * 1.15) * 0.46 + wave;
        const y = lerp(3.75, 9.10, v);
        const z = lerp(-1.55, -1.05 + squeeze * 0.12, Math.sin(v * Math.PI * 0.75)) - v * 0.35;
        outPos.set(x, y, z);

        // Giant suckers staring right forward/downward toward the overhead crane camera!
        outVentral.set(0.08, -0.22, 0.97).normalize();
      },
    },

    // T6: MID-LEFT SINUOUS CURL (Sweeps out left mid-frame & curls its delicate tip into an organic spiral!)
    {
      name: 'LeftSideCurl',
      baseRadius: 0.30,
      tipRadius: 0.028,
      suckerCount: 54,
      suckerStartV: 0.08,
      suckerEndV: 0.94,
      evaluatePoint: (v, tSec, _squeeze, outPos, outVentral) => {
        const wave = Math.sin(tSec * 0.72 + 0.6 - v * 3.5) * 0.11;
        // Emerges mid-left behind flask -> arcs out left -> coils gracefully upward/inward like a question mark!
        const spiralT = smoothstep(0.55, 1.0, v);
        const spiralAngle = spiralT * Math.PI * 1.45;
        const spiralR = (1 - spiralT * 0.58) * 0.62;

        const baseX = lerp(-0.62, -2.02, smoothstep(0.0, 0.62, v));
        const baseY = lerp(2.85, 4.35, smoothstep(0.0, 0.62, v));
        const x = baseX + (Math.cos(spiralAngle) - 1) * spiralR * spiralT + wave * 0.8;
        const y = baseY + Math.sin(spiralAngle) * spiralR * spiralT + Math.sin(v * Math.PI) * 0.35;
        const z = lerp(-1.35, -0.15, smoothstep(0.0, 0.75, v)) + spiralT * 0.18;
        outPos.set(x, y, z);

        outVentral.set(0.42, -0.20, 0.88).normalize();
      },
    },

    // T7: LOWER-RIGHT TRAILING REACH (Emerges behind right mid-body -> sweeps down-right with trailing wet tip!)
    {
      name: 'RightTrailingArm',
      baseRadius: 0.31,
      tipRadius: 0.030,
      suckerCount: 54,
      suckerStartV: 0.08,
      suckerEndV: 0.94,
      evaluatePoint: (v, tSec, _squeeze, outPos, outVentral) => {
        const wave = Math.sin(tSec * 0.66 + 3.1 - v * 3.8) * 0.12;
        const x = lerp(0.75, 1.85, Math.pow(v, 0.78)) + Math.sin(v * Math.PI * 1.3) * 0.42 + wave;
        const y = lerp(2.75, -1.65, Math.pow(v, 0.92)) + Math.cos(tSec * 0.5 + v * 2.5) * 0.06;
        const z = lerp(-1.25, -0.18, Math.sin(v * Math.PI * 0.75));
        outPos.set(x, y, z);

        outVentral.set(-0.46, -0.12, 0.88).normalize();
      },
    },
  ];

  // --- Allocate Reusable Dynamic Tentacle Geometries & Meshes (Zero GC during animation!) ---
  interface TentacleRuntime {
    spec: TentacleSpec;
    geo: THREE.BufferGeometry;
    posArr: Float32Array;
    mesh: THREE.Mesh;
    centers: THREE.Vector3[];
    tangents: THREE.Vector3[];
    ventrals: THREE.Vector3[];
    binormals: THREE.Vector3[];
    radii: Float32Array;
  }

  const tentacles: TentacleRuntime[] = [];
  let totalSuckers = 0;

  for (const spec of tentacleSpecs) {
    const ringStride = RADIAL_SEGS + 1;
    const vertCount = (TUBULAR_SEGS + 1) * ringStride;
    const posArr = new Float32Array(vertCount * 3);
    const uvArr = new Float32Array(vertCount * 2);
    const indices: number[] = [];

    for (let i = 0; i <= TUBULAR_SEGS; i++) {
      const v = i / TUBULAR_SEGS;
      for (let j = 0; j <= RADIAL_SEGS; j++) {
        const u = j / RADIAL_SEGS;
        const idx = i * ringStride + j;
        uvArr[idx * 2] = u;
        uvArr[idx * 2 + 1] = v;
      }
    }

    for (let i = 0; i < TUBULAR_SEGS; i++) {
      for (let j = 0; j < RADIAL_SEGS; j++) {
        const a = i * ringStride + j;
        const b = (i + 1) * ringStride + j;
        const c = (i + 1) * ringStride + (j + 1);
        const d = i * ringStride + (j + 1);
        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
    geo.setIndex(indices);
    disposables.push(geo);

    const mesh = new THREE.Mesh(geo, skinMat);
    mesh.name = `Tentacle_${spec.name}`;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    root.add(mesh);

    const centers: THREE.Vector3[] = [];
    const tangents: THREE.Vector3[] = [];
    const ventrals: THREE.Vector3[] = [];
    const binormals: THREE.Vector3[] = [];
    for (let i = 0; i <= TUBULAR_SEGS; i++) {
      centers.push(new THREE.Vector3());
      tangents.push(new THREE.Vector3());
      ventrals.push(new THREE.Vector3());
      binormals.push(new THREE.Vector3());
    }

    tentacles.push({
      spec,
      geo,
      posArr,
      mesh,
      centers,
      tangents,
      ventrals,
      binormals,
      radii: new Float32Array(TUBULAR_SEGS + 1),
    });
    totalSuckers += spec.suckerCount;
  }

  // --- Single InstancedMesh for ALL ~480 Sculpted Double-Row 3D Suction Cups ---
  const suckerGeo = createSuctionCupGeometry();
  disposables.push(suckerGeo);

  const suckersMesh = new THREE.InstancedMesh(suckerGeo, suckerMat, totalSuckers);
  suckersMesh.name = 'OctopusSuctionCups3D';
  suckersMesh.castShadow = true;
  suckersMesh.receiveShadow = true;
  suckersMesh.frustumCulled = false;
  root.add(suckersMesh);

  // --- Animated 3D Dripping Liquid Strands & Falling Teardrop Beads ---
  const dripAnchors: DripAnchor[] = [];
  {
    let dSeed = 0x93c14a7b;
    const dRand = () => {
      dSeed = (dSeed * 1664525 + 1013904223) >>> 0;
      return dSeed / 0xffffffff;
    };

    // 14 drips hanging directly off the underside of foreground wrapping Tentacles 0 & 1
    const heroDripVs0 = [0.28, 0.36, 0.44, 0.52, 0.60, 0.68, 0.76, 0.84];
    for (const v of heroDripVs0) {
      dripAnchors.push({
        tentacleIndex: 0,
        param: v,
        phaseOffset: dRand(),
        cycleSec: 2.3 + dRand() * 1.9,
        maxLength: 0.75 + dRand() * 1.35,
        thickness: 0.015 + dRand() * 0.011,
        threshold: dRand() * 0.35,
      });
    }
    const heroDripVs1 = [0.26, 0.35, 0.45, 0.55, 0.65, 0.74];
    for (const v of heroDripVs1) {
      dripAnchors.push({
        tentacleIndex: 1,
        param: v,
        phaseOffset: dRand(),
        cycleSec: 2.1 + dRand() * 1.8,
        maxLength: 0.85 + dRand() * 1.45,
        thickness: 0.016 + dRand() * 0.011,
        threshold: dRand() * 0.35,
      });
    }
    // 6 drips hanging from upper-right / lower-right / base coil tentacles
    const extraDrips: Array<[number, number]> = [
      [2, 0.32],
      [2, 0.52],
      [2, 0.72],
      [6, 0.62],
      [7, 0.38],
      [7, 0.64],
    ];
    for (const [ti, v] of extraDrips) {
      dripAnchors.push({
        tentacleIndex: ti,
        param: v,
        phaseOffset: dRand(),
        cycleSec: 2.4 + dRand() * 2.0,
        maxLength: 0.65 + dRand() * 1.15,
        thickness: 0.014 + dRand() * 0.010,
        threshold: 0.15 + dRand() * 0.35,
      });
    }
    // 8 drips streaming directly off the bottom rim of the Matte Black flask!
    const rimAngles = [-0.95, -0.62, -0.32, -0.08, 0.18, 0.45, 0.72, 1.02];
    for (const ang of rimAngles) {
      dripAnchors.push({
        tentacleIndex: -1,
        param: ang,
        phaseOffset: dRand(),
        cycleSec: 2.0 + dRand() * 1.8,
        maxLength: 0.90 + dRand() * 1.45,
        thickness: 0.014 + dRand() * 0.009,
        threshold: dRand() * 0.32,
      });
    }
  }

  // Tapered vertical drip filament (origin at top y=0, stretches downward to y=-1)
  const filamentProfile: THREE.Vector2[] = [
    new THREE.Vector2(2.4, 0.0),    // meniscus collar glued to underside of tentacle/flask
    new THREE.Vector2(1.45, -0.06),
    new THREE.Vector2(0.88, -0.18),
    new THREE.Vector2(0.56, -0.45),
    new THREE.Vector2(0.46, -0.78),
    new THREE.Vector2(0.82, -0.90), // bulbous neck before pendant droplet
    new THREE.Vector2(1.55, -0.96), // pendant teardrop belly
    new THREE.Vector2(0.01, -1.00), // crisp rounded droplet tip
  ];
  const filamentGeo = new THREE.LatheGeometry(filamentProfile, 10);
  disposables.push(filamentGeo);

  const dripStrandsMesh = new THREE.InstancedMesh(filamentGeo, waterMat, dripAnchors.length);
  dripStrandsMesh.name = 'LiquidDripStrands3D';
  dripStrandsMesh.frustumCulled = false;
  root.add(dripStrandsMesh);

  // Detached falling teardrop beads (2 per drip anchor for lush continuous rain-like dripping!)
  const fallingDropGeo = new THREE.SphereGeometry(1, 10, 8);
  disposables.push(fallingDropGeo);

  const fallingDropsMesh = new THREE.InstancedMesh(fallingDropGeo, waterMat, dripAnchors.length * 2);
  fallingDropsMesh.name = 'FallingTeardrops3D';
  fallingDropsMesh.frustumCulled = false;
  root.add(fallingDropsMesh);

  // --- Pre-allocated Scratch Math Objects (100% Zero GC inside update()!) ---
  const _vBias = new THREE.Vector3();
  const _tVec = new THREE.Vector3();
  const _vVec = new THREE.Vector3();
  const _bVec = new THREE.Vector3();
  const _pos = new THREE.Vector3();
  const _sPos = new THREE.Vector3();
  const _sDir = new THREE.Vector3();
  const _quat = new THREE.Quaternion();
  const _scale = new THREE.Vector3();
  const _mat = new THREE.Matrix4();
  const _upY = new THREE.Vector3(0, 1, 0);
  const _hiddenMat = new THREE.Matrix4().makeScale(0, 0, 0);

  /** Samples a smoothly interpolated point & frame along a tentacle at v in [0..1] */
  function sampleTentacleFrame(
    tr: TentacleRuntime,
    v: number,
    outCenter: THREE.Vector3,
    outVentral: THREE.Vector3,
    outBinormal: THREE.Vector3
  ): number {
    const fIdx = clamp01(v) * TUBULAR_SEGS;
    const i0 = Math.min(TUBULAR_SEGS - 1, Math.floor(fIdx));
    const i1 = i0 + 1;
    const frac = fIdx - i0;

    outCenter.lerpVectors(tr.centers[i0], tr.centers[i1], frac);
    outVentral.lerpVectors(tr.ventrals[i0], tr.ventrals[i1], frac).normalize();
    outBinormal.lerpVectors(tr.binormals[i0], tr.binormals[i1], frac).normalize();
    return lerp(tr.radii[i0], tr.radii[i1], frac);
  }

  const update = (
    tSec: number,
    squeezeFactor: number,
    dripIntensity: number,
    envBrightness: number
  ) => {
    const sq = clamp01(squeezeFactor);
    const drip = clamp01(dripIntensity);

    // Subtle material sheen lift during dark abyssal eclipse so wet skin & suckers glow dramatically!
    skinMat.envMapIntensity = lerp(1.65, 1.15, clamp01(envBrightness));
    suckerMat.envMapIntensity = lerp(1.85, 1.25, clamp01(envBrightness));
    waterMat.envMapIntensity = lerp(3.1, 2.3, clamp01(envBrightness));

    let suckerInstanceIdx = 0;

    // 1. Update all 8 organic tapering tentacle meshes + their double-row suction cups
    for (let ti = 0; ti < tentacles.length; ti++) {
      const tr = tentacles[ti];
      const { spec, posArr, centers, tangents, ventrals, binormals, radii } = tr;
      const ringStride = RADIAL_SEGS + 1;

      // Pass A: Evaluate centerline points & ventral bias along spline
      for (let i = 0; i <= TUBULAR_SEGS; i++) {
        const v = i / TUBULAR_SEGS;
        spec.evaluatePoint(v, tSec, sq, centers[i], _vBias);
        ventrals[i].copy(_vBias);

        // Realistic muscular octopus arm taper: thick proximal base -> smooth organic taper -> fine whip tip
        const taper = Math.pow(1 - v, 0.74);
        const musclePulse = 1 + 0.032 * Math.sin(v * 22 - tSec * 2.2 + ti);
        radii[i] = (spec.tipRadius + (spec.baseRadius - spec.tipRadius) * taper) * musclePulse;
      }

      // Pass B: Build smooth orthogonal Frenet/Ventral frames along the arm
      for (let i = 0; i <= TUBULAR_SEGS; i++) {
        if (i === 0) {
          _tVec.subVectors(centers[1], centers[0]).normalize();
        } else if (i === TUBULAR_SEGS) {
          _tVec.subVectors(centers[TUBULAR_SEGS], centers[TUBULAR_SEGS - 1]).normalize();
        } else {
          _tVec.subVectors(centers[i + 1], centers[i - 1]).normalize();
        }
        tangents[i].copy(_tVec);

        // Project ventral bias perpendicular to tangent so suckers stay smoothly aligned without twist artifacts!
        _vVec.copy(ventrals[i]);
        const dot = _vVec.dot(_tVec);
        _vVec.addScaledVector(_tVec, -dot);
        if (_vVec.lengthSq() < 0.0001) {
          _vVec.set(0, 0, 1).addScaledVector(_tVec, -_tVec.z);
        }
        _vVec.normalize();
        ventrals[i].copy(_vVec);

        _bVec.crossVectors(_tVec, _vVec).normalize();
        binormals[i].copy(_bVec);

        // Write cross-section vertices (angle=0 is ventral center u=0/1; angle=PI is dorsal spine u=0.5)
        const r = radii[i];
        const c = centers[i];
        for (let j = 0; j <= RADIAL_SEGS; j++) {
          const u = j / RADIAL_SEGS;
          const phi = u * Math.PI * 2;
          const cosP = Math.cos(phi);
          const sinP = Math.sin(phi);

          // Slightly flatten ventral belly pad (cosP > 0) and subtly arch dorsal ridge (cosP < 0)
          const radialShape = cosP > 0 ? 1 - 0.14 * cosP * cosP : 1 + 0.06 * cosP * cosP;
          const rx = r * radialShape;

          const idx = (i * ringStride + j) * 3;
          posArr[idx] = c.x + (_vVec.x * cosP + _bVec.x * sinP) * rx;
          posArr[idx + 1] = c.y + (_vVec.y * cosP + _bVec.y * sinP) * rx;
          posArr[idx + 2] = c.z + (_vVec.z * cosP + _bVec.z * sinP) * rx;
        }
      }

      (tr.geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      tr.geo.computeVertexNormals();

      // Pass C: Place staggered alternating double rows of 3D concave suction cups along ventral face!
      for (let s = 0; s < spec.suckerCount; s++) {
        // Non-linear spacing: bigger cups spaced wider near base, dense tiny cups toward tip!
        const frac = s / Math.max(1, spec.suckerCount - 1);
        const v = lerp(spec.suckerStartV, spec.suckerEndV, Math.pow(frac, 0.86));
        const rLocal = sampleTentacleFrame(tr, v, _pos, _vVec, _bVec);

        // Alternating left/right double row (±0.54 rad = ±31° off ventral center)
        const side = s % 2 === 0 ? 1 : -1;
        const rowAngle = side * 0.54;
        const cosA = Math.cos(rowAngle);
        const sinA = Math.sin(rowAngle);

        _sDir.set(
          _vVec.x * cosA + _bVec.x * sinA,
          _vVec.y * cosA + _bVec.y * sinA,
          _vVec.z * cosA + _bVec.z * sinA
        ).normalize();

        // Seat cup base firmly into the flattened ventral skin
        const mountDist = rLocal * 0.86;
        _sPos.copy(_pos).addScaledVector(_sDir, mountDist);

        // Cup size scales proportionally with local tentacle radius (prominent, tactile macro suckers!)
        const cupR = rLocal * (0.43 + 0.04 * Math.sin(s * 1.7));
        const cupH = cupR * 0.92;

        _quat.setFromUnitVectors(_upY, _sDir);
        _scale.set(cupR, cupH, cupR);
        _mat.compose(_sPos, _quat, _scale);
        suckersMesh.setMatrixAt(suckerInstanceIdx++, _mat);
      }
    }
    suckersMesh.instanceMatrix.needsUpdate = true;

    // 2. Update 3D glossy liquid drip strands & falling teardrops!
    if (drip <= 0.005) {
      dripStrandsMesh.visible = false;
      fallingDropsMesh.visible = false;
      return;
    }
    dripStrandsMesh.visible = true;
    fallingDropsMesh.visible = true;

    for (let i = 0; i < dripAnchors.length; i++) {
      const a = dripAnchors[i];
      const activeStrength = smoothstep(a.threshold, Math.min(1, a.threshold + 0.35), drip);
      if (activeStrength <= 0.005) {
        dripStrandsMesh.setMatrixAt(i, _hiddenMat);
        fallingDropsMesh.setMatrixAt(i * 2, _hiddenMat);
        fallingDropsMesh.setMatrixAt(i * 2 + 1, _hiddenMat);
        continue;
      }

      // Compute live anchor world point on the underside of the tentacle or bottom rim of the flask
      if (a.tentacleIndex >= 0) {
        const tr = tentacles[a.tentacleIndex];
        const rLocal = sampleTentacleFrame(tr, a.param, _pos, _vVec, _bVec);
        // Anchor directly underneath the tentacle (-Y)
        _pos.y -= rLocal * 0.82;
      } else {
        // Bottle bottom corner rim (y = 0.04, r = 0.86)
        _pos.set(Math.sin(a.param) * 0.86, 0.05, Math.cos(a.param) * 0.86);
      }

      const cycle = ((tSec / a.cycleSec) + a.phaseOffset) % 1.0;

      // Stretching filament phase: grows slowly downward (0..0.68), pinches & snaps slightly back (0.68..1.0)
      let lenFrac: number;
      let pinchScale = 1.0;
      if (cycle < 0.68) {
        const u = cycle / 0.68;
        lenFrac = 0.14 + 0.86 * (u * u * (1.8 - 0.8 * u));
      } else {
        const u = (cycle - 0.68) / 0.32;
        // Elastic snap-back oscillation after droplet detaches!
        lenFrac = lerp(0.86, 0.14, smoothstep(0, 0.45, u));
        pinchScale = lerp(0.62, 1.0, smoothstep(0.1, 0.6, u));
      }

      const strandLen = a.maxLength * lenFrac * activeStrength;
      const thick = a.thickness * pinchScale * (0.75 + 0.25 * activeStrength);

      _quat.identity();
      _scale.set(thick, strandLen, thick);
      _mat.compose(_pos, _quat, _scale);
      dripStrandsMesh.setMatrixAt(i, _mat);

      // Falling detached teardrops (2 staggered drops per emitter!)
      for (let d = 0; d < 2; d++) {
        const dropCycle = (cycle - 0.68 + d * 0.5 + 2.0) % 1.0;
        if (dropCycle < 0.48) {
          const fallT = dropCycle / 0.48;
          // Gravity acceleration downward from the filament tip!
          const dropY = _pos.y - a.maxLength * 0.85 * activeStrength - fallT * fallT * 3.85;
          const dropR = a.thickness * (1.75 - 0.25 * fallT) * activeStrength;
          const stretchY = dropR * (1.35 + fallT * 0.95);
          _sPos.set(_pos.x, dropY, _pos.z);
          _scale.set(dropR, stretchY, dropR);
          _mat.compose(_sPos, _quat, _scale);
          fallingDropsMesh.setMatrixAt(i * 2 + d, _mat);
        } else {
          fallingDropsMesh.setMatrixAt(i * 2 + d, _hiddenMat);
        }
      }
    }

    dripStrandsMesh.instanceMatrix.needsUpdate = true;
    fallingDropsMesh.instanceMatrix.needsUpdate = true;
  };

  // Run an initial pose build at t = 0 so geometry & normals are valid immediately
  update(0, 0.15, 0.0, 0.85);

  return {
    root,
    update,
    dispose: () => {
      skinTextures.dispose();
      for (const item of disposables) {
        item.dispose();
      }
    },
  };
}
