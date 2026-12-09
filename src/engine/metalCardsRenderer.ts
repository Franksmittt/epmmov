import * as THREE from 'three';
import {
  CARD_PALETTES,
  MetalCardVariant,
  createBrushedMetalRoughnessMap,
  createCanvasColorTexture,
  createCustomCardTexture,
  createDefaultBackCanvas,
  createDefaultFrontCanvas,
  createRadialAnisotropyMap,
  ensureSubstratesLoaded,
} from './metalCardsArtwork';
import {
  DEFAULT_METAL_CARDS_COPY,
  DEFAULT_METAL_CARDS_LAYERS,
  METAL_CARDS_BAR,
  METAL_CARDS_BEAT,
  METAL_CARDS_BLACK_START,
  METAL_CARDS_CORE_DURATION,
  METAL_CARDS_CREW_START,
  METAL_CARDS_DURATION,
  METAL_CARDS_FOUNDERS_START,
  METAL_CARDS_INTRO_DURATION,
  METAL_CARDS_OUTRO_START,
  METAL_CARDS_SHOWCASE_DURATION,
  METAL_CARDS_SOLO_DURATION,
  METAL_CARDS_SPOTLIGHT_START,
  MetalCardsCustomCopy,
  MetalCardsImages,
  MetalCardsLayerFlags,
  MetalCardsSlotKey,
} from './metalCardsTimeline';

// Exact ISO/IEC 7810 ID-1 credit card dimensions (85.60 × 53.98 mm, radius 3.18 mm)
const CARD_W = 3.424;
const CARD_H = 2.159;
const CARD_R = 0.132;
const CARD_THICK = 0.056; // Solid CNC-milled luxury metal card feel

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeOutQuart(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 4);
}

function easeInOutQuart(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 8 * c * c * c * c : 1 - Math.pow(-2 * c + 2, 4) / 2;
}

/**
 * Clean 106-BPM beat-reactive impulse (0..1) aligned to the exact track downbeats.
 * Decays smoothly over 180ms after each beat so studio lights & card glints subtly punch with the 808s.
 */
function getTrapBeatPulse(t: number): number {
  const beatPhase = ((t % METAL_CARDS_BEAT) + METAL_CARDS_BEAT) % METAL_CARDS_BEAT;
  return Math.exp(-beatPhase / 0.13);
}

function createRoundedCardShape(w: number, h: number, r: number): THREE.Shape {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

/**
 * Creates a rounded-corner card face plate with exact normalized [0..1] UVs
 * and clean uniform vertex tangents for artifact-free PBR conic anisotropy.
 */
function createNormalizedCardFaceGeometry(): THREE.ShapeGeometry {
  const shape = createRoundedCardShape(CARD_W - 0.008, CARD_H - 0.008, CARD_R - 0.004);
  const geom = new THREE.ShapeGeometry(shape, 24);

  const pos = geom.attributes.position;
  const uvArr = new Float32Array(pos.count * 2);
  const tanArr = new Float32Array(pos.count * 4);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvArr[i * 2] = clamp01((x + CARD_W * 0.5) / CARD_W);
    uvArr[i * 2 + 1] = clamp01((y + CARD_H * 0.5) / CARD_H);
    // Uniform +X tangent so radial anisotropyMap renders a seamless sunburst
    tanArr[i * 4] = 1;
    tanArr[i * 4 + 1] = 0;
    tanArr[i * 4 + 2] = 0;
    tanArr[i * 4 + 3] = 1;
  }

  geom.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  geom.setAttribute('tangent', new THREE.BufferAttribute(tanArr, 4));
  geom.computeVertexNormals();
  return geom;
}

function createExtrudedCardCoreGeometry(): THREE.ExtrudeGeometry {
  const shape = createRoundedCardShape(CARD_W - 0.014, CARD_H - 0.014, CARD_R - 0.006);
  const depth = CARD_THICK - 0.014;
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.007,
    bevelSize: 0.007,
    bevelSegments: 4,
    curveSegments: 24,
  });
  geom.translate(0, 0, -depth * 0.5);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Generates a high-contrast dark luxury studio softbox PMREM environment map.
 * Unlike bright RoomEnvironment, dark studio walls keep black titanium deeply obsidian
 * while crisp luminous softbox strips ignite razor-sharp metallic edges and conic sweeps.
 */
function buildDarkStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x020102);

  // Overhead primary softbox strip (creates the bright clean top specular sweep)
  const topSoftbox = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 7),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(4.2, 4.05, 3.95), side: THREE.DoubleSide }),
  );
  topSoftbox.position.set(-1.5, 9.5, 7.5);
  topSoftbox.lookAt(0, 0, 0);
  envScene.add(topSoftbox);

  // Left cool-silver grazing rim strip (ignites beveled edges during flips)
  const leftStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(4.5, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 2.95, 3.2), side: THREE.DoubleSide }),
  );
  leftStrip.position.set(-11, 2, 5);
  leftStrip.lookAt(0, 0, 0);
  envScene.add(leftStrip);

  // Right angled specular strip (balances conic bow-tie reflection on right wing)
  const rightStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 14),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.45, 2.3), side: THREE.DoubleSide }),
  );
  rightStrip.position.set(11, -1.5, 6);
  rightStrip.lookAt(0, 0, 0);
  envScene.add(rightStrip);

  // Lower-right warm oxblood/crimson studio floor bounce
  const crimsonBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.45, 0.14, 0.28), side: THREE.DoubleSide }),
  );
  crimsonBounce.position.set(5, -9, 4);
  crimsonBounce.lookAt(0, 0, 0);
  envScene.add(crimsonBounce);

  // Subtle back-rim halo strip
  const backStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 4),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.2, 2.35), side: THREE.DoubleSide }),
  );
  backStrip.position.set(0, 5, -10);
  backStrip.lookAt(0, 0, 0);
  envScene.add(backStrip);

  const renderTarget = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();

  // Dispose temporary env scene resources
  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      (obj.material as THREE.Material).dispose();
    }
  });

  return renderTarget.texture;
}

interface CardRig {
  variant: MetalCardVariant;
  frontSlot: MetalCardsSlotKey;
  backSlot: MetalCardsSlotKey;
  group: THREE.Group;
  coreMesh: THREE.Mesh;
  frontMesh: THREE.Mesh;
  backMesh: THREE.Mesh;
  coreMat: THREE.MeshPhysicalMaterial;
  frontMat: THREE.MeshPhysicalMaterial;
  backMat: THREE.MeshPhysicalMaterial;
  frontTex: THREE.Texture | null;
  backTex: THREE.Texture | null;
  frontImageRef: HTMLImageElement | null | undefined;
  backImageRef: HTMLImageElement | null | undefined;
}

interface CardPose {
  visible: boolean;
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  scale: number;
}

interface SceneChoreography {
  cards: [CardPose, CardPose, CardPose]; // [0: Obsidian, 1: Gold, 2: Crimson]
  lightIntensity: number;
  keyAngle: number;
  keyElev: number;
  rimBoost: number;
  cameraZ: number;
  backdropPulse: number;
}

// Pre-allocated choreography state (zero per-frame heap allocations)
const CHOREO_STATE: SceneChoreography = {
  cards: [
    { visible: true, x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, scale: 1 },
    { visible: false, x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, scale: 1 },
    { visible: false, x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, scale: 1 },
  ],
  lightIntensity: 1,
  keyAngle: 0,
  keyElev: 2.8,
  rimBoost: 1,
  cameraZ: 8.6,
  backdropPulse: 1,
};

function setPose(
  target: CardPose,
  visible: boolean,
  x: number,
  y: number,
  z: number,
  rx: number,
  ry: number,
  rz: number,
  scale = 1,
) {
  target.visible = visible;
  target.x = x;
  target.y = y;
  target.z = z;
  target.rx = rx;
  target.ry = ry;
  target.rz = rz;
  target.scale = scale;
}

const DEG = Math.PI / 180;

/**
 * Forensic 1:1 Choreography matching all 148 extracted frames of the reference video:
 * - Act I (0.00–2.35s): Lead Obsidian card emerges flat front-facing out of dark shadow
 *   with sweeping overhead conic light, easing subtly back into center.
 * - Act II (2.35–3.53s): Obsidian rises & pitches -68° back into dramatic rim-lit hover,
 *   then snaps decisively upright at 3.47s.
 * - Act III (3.53–7.07s): Crimson (back) & Gold (front) unfurl from behind into a
 *   120°-phased 3D vertical carousel showcasing all 6 front & back faces + edge glints,
 *   slowing gently and dipping into dark studio shadow at 7.05s.
 * - Act IV (7.07–9.83s): Studio lights rise onto the iconic +16.2° diagonal hero stack
 *   (Gold top, Obsidian middle, Crimson closest foreground) with unified sweeping light.
 */
function evaluateChoreography(rawCoreTime: number): SceneChoreography {
  const t = ((rawCoreTime % METAL_CARDS_CORE_DURATION) + METAL_CARDS_CORE_DURATION) % METAL_CARDS_CORE_DURATION;
  const c0 = CHOREO_STATE.cards[0]; // Obsidian
  const c1 = CHOREO_STATE.cards[1]; // Gold
  const c2 = CHOREO_STATE.cards[2]; // Crimson

  // ------------------------------------------------------------------
  // ACT I: 0.00s – 2.35s — OBSIDIAN MONOLITH EMERGENCE & STUDIO SWEEP
  // ------------------------------------------------------------------
  if (t < 2.35) {
    const p = t / 2.35;
    const lightFade = easeInOutCubic(clamp01((t - 0.08) / 1.32));
    const drift = easeOutCubic(p);

    // At cameraZ=14.6 (fov=36°, 9:16), z=+1.3 -> 71% frame width (~14.5% padding each side)
    // gliding smoothly back to z=-1.1 -> 60% frame width (~20% padding each side), matching reference!
    const y = lerp(-0.18, 0.22, drift);
    const z = lerp(1.3, -1.1, drift);
    const rx = lerp(4, -1.5, drift) * DEG;
    const ry = Math.sin(p * Math.PI) * -3.5 * DEG;

    setPose(c0, true, 0, y, z, rx, ry, 0, 1);
    setPose(c1, false, 0, y, z - 0.14, 0, 0, 0, 0.94);
    setPose(c2, false, 0, y, z - 0.28, 0, 0, 0, 0.94);

    CHOREO_STATE.lightIntensity = lerp(0.03, 1.18, lightFade);
    CHOREO_STATE.keyAngle = lerp(-1.15, 0.55, smoothstep(p));
    CHOREO_STATE.keyElev = lerp(1.9, 3.6, smoothstep(p));
    CHOREO_STATE.rimBoost = lerp(0.25, 1.15, lightFade);
    CHOREO_STATE.cameraZ = 14.6;
    CHOREO_STATE.backdropPulse = lerp(0.65, 1.0, lightFade);
    return CHOREO_STATE;
  }

  // ------------------------------------------------------------------
  // ACT II: 2.35s – 3.53s — SUSPENSE TILT-BACK & FORWARD SNAP-IN
  // ------------------------------------------------------------------
  if (t < 3.53) {
    let y = 0.22;
    let z = -1.1;
    let rx = -1.5 * DEG;
    let ry = 0;
    let rz = 0;
    let rimBoost = 1.15;

    if (t < 2.74) {
      // Swift rise + backward pitch into dramatic top silhouette
      const p = easeInOutCubic((t - 2.35) / (2.74 - 2.35));
      const snapPulse = Math.sin(p * Math.PI) * 0.35;
      y = lerp(0.22, 1.48, p);
      z = lerp(-1.1, -1.35, p) + snapPulse;
      rx = lerp(-1.5, -67, p) * DEG;
      ry = Math.sin(p * Math.PI) * -5 * DEG;
      rz = Math.sin(p * Math.PI) * -2.5 * DEG;
      rimBoost = lerp(1.15, 2.35, p);
    } else if (t < 3.14) {
      // Hover near top tilted back catching bright metallic rim
      const p = (t - 2.74) / (3.14 - 2.74);
      y = lerp(1.48, 1.56, smoothstep(p));
      z = lerp(-1.35, -1.42, smoothstep(p));
      rx = lerp(-67, -70, smoothstep(p)) * DEG;
      ry = lerp(-1.5, 1.5, smoothstep(p)) * DEG;
      rimBoost = 2.55;
    } else {
      // Decisive swing upright back to center-front lock
      const p = easeOutQuart((t - 3.14) / (3.53 - 3.14));
      y = lerp(1.56, 0.22, p);
      z = lerp(-1.42, -0.35, p);
      rx = lerp(-70, 0, p) * DEG;
      ry = lerp(1.5, 0, p) * DEG;
      rimBoost = lerp(2.55, 1.45, p);
    }

    setPose(c0, true, 0, y, z, rx, ry, rz, 1);
    setPose(c1, false, 0, y, z - 0.12, 0, 0, 0, 0.94);
    setPose(c2, false, 0, y, z - 0.24, 0, 0, 0, 0.94);

    CHOREO_STATE.lightIntensity = 1.16;
    CHOREO_STATE.keyAngle = lerp(0.55, -0.35, (t - 2.35) / (3.53 - 2.35));
    CHOREO_STATE.keyElev = 3.8;
    CHOREO_STATE.rimBoost = rimBoost;
    CHOREO_STATE.cameraZ = 14.6;
    CHOREO_STATE.backdropPulse = 1.0;
    return CHOREO_STATE;
  }

  // ------------------------------------------------------------------
  // ACT III: 3.53s – 7.07s — 3-CARD 3D ORBITAL FERRIS-WHEEL CAROUSEL
  // ------------------------------------------------------------------
  if (t < 7.07) {
    const actT = t - 3.53;
    const actDur = 7.07 - 3.53; // 3.54s
    const norm = actT / actDur;

    // Smooth unfurl envelope (0 → 1 in 0.42s)
    const unfold = easeOutCubic(clamp01(actT / 0.42));

    // Smooth deceleration near the end of the carousel (6.15s–7.07s)
    const speedRamp =
      norm < 0.72
        ? norm * 1.18
        : 0.72 * 1.18 + (1 - Math.pow(1 - (norm - 0.72) / 0.28, 2.2)) * 0.22;
    const theta = speedRamp * Math.PI * 3.15;

    // Gentle shared diagonal roll tilt matching reference (+14° to +20° sweeping organically)
    const rollAngle =
      unfold * (14.5 + Math.sin(theta * 0.65) * 6.0) * DEG;

    // Orbital ellipse radii tuned for spacious 9:16 framing with >=12% side padding at every angle
    const radiusY = 1.38 * unfold;
    const radiusZ = 1.05 * unfold;
    const radiusX = 0.14 * unfold;

    const offsets = [
      Math.PI * 0.5, // Card 0: Obsidian starts at top (sin = +1)
      -Math.PI * 0.16, // Card 1: Gold starts center-lower
      -Math.PI * 0.84, // Card 2: Crimson starts bottom-back
    ];

    const poses = [c0, c1, c2];
    for (let i = 0; i < 3; i++) {
      const ph = theta + offsets[i];

      const orbitY = Math.sin(ph) * radiusY;
      const orbitZ = Math.cos(ph) * radiusZ - 0.25;
      const orbitX = Math.sin(ph + i * 1.1) * radiusX;

      const x = lerp(0, orbitX, unfold);
      const y = lerp(i === 0 ? 0.22 : 0.18, orbitY, unfold);
      const z = lerp(-0.35 - i * 0.08, orbitZ, unfold);

      const basePitch =
        i === 0
          ? -theta * 1.46
          : i === 1
            ? -theta * 1.46 + Math.PI * 0.32
            : -theta * 1.46 - Math.PI * 0.68;

      const rx = lerp(i === 0 ? 0 : i === 2 ? Math.PI : 0, basePitch, unfold);
      const ry = Math.cos(ph) * 15 * DEG * unfold;
      const rz = rollAngle + Math.sin(ph + i * 0.7) * 5.0 * DEG * unfold;

      setPose(poses[i], true, x, y, z, rx, ry, rz, lerp(1.0, 0.9, unfold));
    }

    // Velvety studio blackout dip from 6.52s → 7.07s
    const endDip = clamp01((t - 6.52) / (7.07 - 6.52));
    const brightness = lerp(1.18, 0.05, easeInOutCubic(endDip));

    CHOREO_STATE.lightIntensity = brightness;
    CHOREO_STATE.keyAngle = Math.sin(theta * 0.75) * 0.9;
    CHOREO_STATE.keyElev = 3.4 + Math.cos(theta * 0.5) * 0.7;
    CHOREO_STATE.rimBoost = lerp(1.9, 0.25, easeInOutCubic(endDip));
    CHOREO_STATE.cameraZ = lerp(14.6, 15.8, unfold);
    CHOREO_STATE.backdropPulse = lerp(1.05, 0.55, easeInOutCubic(endDip));
    return CHOREO_STATE;
  }

  // ------------------------------------------------------------------
  // ACT IV: 7.07s – 9.833s — STACKED TRIO HERO FAN & UNIFIED SWEEP
  // ------------------------------------------------------------------
  const actT = t - 7.07;
  const actDur = METAL_CARDS_CORE_DURATION - 7.07; // 2.763s
  const norm = clamp01(actT / actDur);

  // Smooth studio light rise out of the dark bridge (7.07s → 8.05s)
  const lightRise = easeOutCubic(clamp01(actT / 0.98));
  // Subtle luxury fan settlement (7.07s → 8.35s) + continuous living micro-drift
  const settle = easeOutQuart(clamp01(actT / 1.28));
  const microDrift = smoothstep(norm);

  // Exact +16.2° diagonal angle (left lower, right higher — 1:1 match to reference!)
  const rz = lerp(19.5, 16.2, settle) * DEG;
  const rx = lerp(-12, -2.5, settle) * DEG;
  const ry = lerp(9.5, -4.5, microDrift) * DEG;

  // Generous 18%-20% clean side padding & balanced vertical stack inside 9:16
  const fanGapY = lerp(1.18, 1.46, settle);
  const fanOffsetX = lerp(-0.1, -0.02, settle);
  const stackCenterY = lerp(-0.22, 0.06, settle);

  // Exact Z layering:
  // TOP    = Card 2 (Gold)     at z = -0.62 (farthest back)
  // MIDDLE = Card 1 (Obsidian) at z =  0.00 (middle, overlaps lower Gold)
  // BOTTOM = Card 3 (Crimson)  at z = +0.62 (closest foreground, overlaps lower Obsidian)
  setPose(c1, true, fanOffsetX - 0.05, stackCenterY + fanGapY, -0.62, rx, ry, rz, 0.88);
  setPose(c0, true, fanOffsetX, stackCenterY, 0.0, rx, ry, rz, 0.88);
  setPose(c2, true, fanOffsetX + 0.05, stackCenterY - fanGapY, 0.62, rx, ry, rz, 0.88);

  CHOREO_STATE.lightIntensity = lerp(0.05, 1.24, lightRise);
  CHOREO_STATE.keyAngle = lerp(-0.95, 0.85, microDrift);
  CHOREO_STATE.keyElev = lerp(2.2, 3.9, lightRise);
  CHOREO_STATE.rimBoost = lerp(0.3, 1.35, lightRise);
  CHOREO_STATE.cameraZ = lerp(15.4, 16.0, microDrift);
  CHOREO_STATE.backdropPulse = lerp(0.58, 1.05, lightRise);
  return CHOREO_STATE;
}

/**
 * Dynamic 3D Solo Card Spotlight Choreography (3.667s per card):
 * - Spotlight 0 (Crew):       shows rigs[1] (Brushed Titanium) SOLO
 * - Spotlight 1 (Founders):   shows rigs[0] (Black Metal & 24K Gold) SOLO
 * - Spotlight 2 (Black Card): shows rigs[2] (Forged Carbon & Yellow) SOLO
 * Positioned cleanly in upper-middle stage (y = +1.18) with generous side margins
 * so the huge mobile-readable Name (above) and Price + 3 Perks (below) never collide.
 */
function evaluateSoloSpotlightChoreography(
  spotlightIdx: 0 | 1 | 2,
  localT: number,
): SceneChoreography {
  const dur = METAL_CARDS_SOLO_DURATION;
  const activeRigIdx = spotlightIdx === 0 ? 1 : spotlightIdx === 1 ? 0 : 2;

  for (let i = 0; i < 3; i++) {
    setPose(CHOREO_STATE.cards[i], false, 0, 1.18, -4, 0, 0, 0, 0.8);
  }

  const inP = clamp01(localT / 0.46);
  const outP = clamp01((localT - (dur - 0.36)) / 0.36);
  const holdNorm = clamp01((localT - 0.46) / Math.max(0.01, dur - 0.82));

  const inEase = easeOutQuart(inP);
  const outEase = easeInOutCubic(outP);

  // Dynamic whip-in from right -> living 3D hero hover -> whip-out to left
  let x = lerp(5.2, 0, inEase);
  let y = lerp(0.75, 1.18, inEase) + Math.sin(holdNorm * Math.PI * 2) * 0.08;
  let z = lerp(-1.4, 0.12, inEase);
  let ry = lerp(-56, -12, inEase) * DEG + Math.sin(holdNorm * Math.PI) * 24 * DEG;
  let rx = lerp(14, -4, inEase) * DEG + Math.cos(holdNorm * Math.PI * 1.4) * 5 * DEG;
  let rz = lerp(-14, 3.5, inEase) * DEG - holdNorm * 6.5 * DEG;
  let scale = lerp(0.72, 0.96, inEase);

  if (outP > 0) {
    x = lerp(x, -5.4, outEase);
    z = lerp(z, -1.6, outEase);
    ry = lerp(ry, 58 * DEG, outEase);
    rz = lerp(rz, 14 * DEG, outEase);
    scale = lerp(scale, 0.72, outEase);
  }

  setPose(CHOREO_STATE.cards[activeRigIdx], true, x, y, z, rx, ry, rz, scale);

  const lumIn = easeOutCubic(clamp01(localT / 0.25));
  const lumOut = 1 - smoothstep(clamp01((localT - (dur - 0.22)) / 0.22));
  CHOREO_STATE.lightIntensity = 1.24 * lumIn * lumOut;
  // Brisk sweeping studio key light so brushed metal / 24K gold / forged carbon glints continuously
  CHOREO_STATE.keyAngle = lerp(-1.15, 1.15, smoothstep(clamp01(localT / dur)));
  CHOREO_STATE.keyElev = 3.5 + Math.sin(holdNorm * Math.PI) * 0.8;
  CHOREO_STATE.rimBoost = 1.65 + Math.sin(inP * Math.PI) * 1.1;
  CHOREO_STATE.cameraZ = 14.8;
  CHOREO_STATE.backdropPulse = 1.0 * lumIn * lumOut;
  return CHOREO_STATE;
}

class MetalCardsWebGLEngine {
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private keyLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private fillLight: THREE.DirectionalLight;
  private crimsonLight: THREE.PointLight;
  private ambientLight: THREE.AmbientLight;

  private envMap: THREE.Texture | null = null;
  private radialAnisoMap: THREE.DataTexture;
  private brushedRoughnessMap: THREE.CanvasTexture;
  private coreGeometry: THREE.ExtrudeGeometry;
  private faceGeometry: THREE.ShapeGeometry;

  private rigs: [CardRig, CardRig, CardRig];
  private width = 0;
  private height = 0;
  private isSoftwareGl = false;
  private maxAnisotropy = 4;
  private lastCopySignature = '';
  private webglFailed = false;

  constructor() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(36, 9 / 16, 0.1, 60);
    this.camera.position.set(0, 0, 8.6);
    this.camera.lookAt(0, 0, 0);

    // Studio lighting rig
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.16);
    this.scene.add(this.ambientLight);

    this.keyLight = new THREE.DirectionalLight(0xfffaf2, 3.2);
    this.keyLight.position.set(-2, 4, 6);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0xffffff, 2.2);
    this.rimLight.position.set(3.5, 5.5, 2.5);
    this.scene.add(this.rimLight);

    this.fillLight = new THREE.DirectionalLight(0xdce6ff, 0.85);
    this.fillLight.position.set(-5.5, -1.5, 4.5);
    this.scene.add(this.fillLight);

    this.crimsonLight = new THREE.PointLight(0xa31430, 2.8, 22, 1.5);
    this.crimsonLight.position.set(3.2, -5.2, 2.8);
    this.scene.add(this.crimsonLight);

    // Shared procedural PBR maps & precision card geometries
    this.radialAnisoMap = createRadialAnisotropyMap();
    this.brushedRoughnessMap = createBrushedMetalRoughnessMap();
    this.coreGeometry = createExtrudedCardCoreGeometry();
    this.faceGeometry = createNormalizedCardFaceGeometry();

    this.initRenderer();

    this.rigs = [
      this.createCardRig('obsidian', 'card1Front', 'card1Back'),
      this.createCardRig('gold', 'card2Front', 'card2Back'),
      this.createCardRig('crimson', 'card3Front', 'card3Back'),
    ];
    this.rigs.forEach((rig) => this.scene.add(rig.group));
  }

  private initRenderer() {
    try {
      const probeCanvas = document.createElement('canvas');
      const glProbe = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!glProbe) {
        this.webglFailed = true;
        return;
      }
      const debugInfo = glProbe.getExtension('WEBGL_debug_renderer_info');
      const rendererStr = debugInfo
        ? String(glProbe.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '')
        : '';
      this.isSoftwareGl = /SwiftShader|Software|llvmpipe|Mesa/i.test(rendererStr);

      const renderer = new THREE.WebGLRenderer({
        antialias: !this.isSoftwareGl,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.setClearColor(0x000000, 0);

      this.maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 4);
      this.envMap = buildDarkStudioEnvironment(renderer);
      this.scene.environment = this.envMap;
      this.renderer = renderer;
    } catch {
      this.webglFailed = true;
    }
  }

  private createCardRig(
    variant: MetalCardVariant,
    frontSlot: MetalCardsSlotKey,
    backSlot: MetalCardsSlotKey,
  ): CardRig {
    const palette = CARD_PALETTES[variant];
    const group = new THREE.Group();

    const coreMat = new THREE.MeshPhysicalMaterial({
      color: palette.edgeColor,
      metalness: palette.edgeMetalness,
      roughness: palette.edgeRoughness,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.85,
    });
    const coreMesh = new THREE.Mesh(this.coreGeometry, coreMat);
    group.add(coreMesh);

    const makeFaceMat = () =>
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: palette.faceMetalness,
        roughness: palette.faceRoughness,
        roughnessMap: this.brushedRoughnessMap,
        anisotropy: palette.anisotropyStrength,
        anisotropyMap: this.radialAnisoMap,
        clearcoat: 0.42,
        clearcoatRoughness: 0.2,
        envMapIntensity: palette.faceEnvIntensity,
      });

    const frontMat = makeFaceMat();
    const backMat = makeFaceMat();

    const frontMesh = new THREE.Mesh(this.faceGeometry, frontMat);
    frontMesh.position.z = CARD_THICK * 0.5 + 0.0012;
    group.add(frontMesh);

    const backMesh = new THREE.Mesh(this.faceGeometry, backMat);
    backMesh.position.z = -(CARD_THICK * 0.5 + 0.0012);
    backMesh.rotation.y = Math.PI;
    group.add(backMesh);

    return {
      variant,
      frontSlot,
      backSlot,
      group,
      coreMesh,
      frontMesh,
      backMesh,
      coreMat,
      frontMat,
      backMat,
      frontTex: null,
      backTex: null,
      frontImageRef: undefined,
      backImageRef: undefined,
    };
  }

  private syncTextures(copy: MetalCardsCustomCopy, customImages?: MetalCardsImages) {
    const subRev = ensureSubstratesLoaded();
    const copySig = `${subRev}|${copy.brandName}|${copy.networkLabel}|${copy.cardNumber}|${copy.validThru}|${copy.cvv}|${copy.serviceLine}`;
    const copyChanged = copySig !== this.lastCopySignature;
    this.lastCopySignature = copySig;

    for (const rig of this.rigs) {
      const nextFrontImg = customImages?.[rig.frontSlot] ?? null;
      const nextBackImg = customImages?.[rig.backSlot] ?? null;

      // Sync Front face texture
      const frontNeedsRebuild =
        rig.frontTex === null ||
        rig.frontImageRef !== nextFrontImg ||
        (!nextFrontImg && copyChanged);

      if (frontNeedsRebuild) {
        if (rig.frontTex) rig.frontTex.dispose();
        rig.frontTex = nextFrontImg
          ? createCustomCardTexture(nextFrontImg, this.maxAnisotropy)
          : createCanvasColorTexture(createDefaultFrontCanvas(rig.variant, copy), this.maxAnisotropy);
        rig.frontMat.map = rig.frontTex;
        rig.frontMat.needsUpdate = true;
        rig.frontImageRef = nextFrontImg;
      }

      // Sync Back face texture
      const backNeedsRebuild =
        rig.backTex === null ||
        rig.backImageRef !== nextBackImg ||
        (!nextBackImg && copyChanged);

      if (backNeedsRebuild) {
        if (rig.backTex) rig.backTex.dispose();
        rig.backTex = nextBackImg
          ? createCustomCardTexture(nextBackImg, this.maxAnisotropy)
          : createCanvasColorTexture(createDefaultBackCanvas(rig.variant, copy), this.maxAnisotropy);
        rig.backMat.map = rig.backTex;
        rig.backMat.needsUpdate = true;
        rig.backImageRef = nextBackImg;
      }
    }
  }

  private syncMaterialFlags(layers: MetalCardsLayerFlags) {
    for (const rig of this.rigs) {
      const palette = CARD_PALETTES[rig.variant];

      const applyFaceStyle = (mat: THREE.MeshPhysicalMaterial, hasCustomImg: boolean) => {
        if (hasCustomImg) {
          mat.metalness = layers.customArtworkSheen ? 0.42 : 0.14;
          mat.roughness = layers.customArtworkSheen ? 0.28 : 0.38;
          mat.anisotropy = layers.anisotropicMetal && layers.customArtworkSheen ? 0.72 : 0.0;
          mat.clearcoat = layers.customArtworkSheen ? 0.55 : 0.25;
          mat.clearcoatRoughness = 0.2;
          mat.envMapIntensity = layers.customArtworkSheen ? 1.25 : 0.85;
        } else {
          mat.metalness = palette.faceMetalness;
          mat.roughness = palette.faceRoughness;
          mat.anisotropy = layers.anisotropicMetal ? palette.anisotropyStrength : 0.0;
          mat.clearcoat = 0.42;
          mat.clearcoatRoughness = 0.2;
          mat.envMapIntensity = palette.faceEnvIntensity;
        }
      };

      applyFaceStyle(rig.frontMat, Boolean(rig.frontImageRef));
      applyFaceStyle(rig.backMat, Boolean(rig.backImageRef));
      rig.coreMesh.visible = layers.metallicBevelRim;
    }
  }

  public renderTo2DCanvas(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    timeSec: number,
    layers: MetalCardsLayerFlags,
    copy: MetalCardsCustomCopy,
    customImages?: MetalCardsImages,
  ) {
    const useBookends = layers.introAndOutro !== false;
    const useSpotlights = layers.soloSpotlights !== false;

    const introLen = useBookends ? METAL_CARDS_INTRO_DURATION : 0;
    const coreStart = introLen;
    const showcaseLen = useBookends ? METAL_CARDS_SHOWCASE_DURATION : METAL_CARDS_CORE_DURATION;
    const coreEnd = coreStart + showcaseLen;
    const spotlightsLen = useSpotlights ? METAL_CARDS_SOLO_DURATION * 3 : 0;
    const spotlightEnd = coreEnd + spotlightsLen;
    const outroLen = useBookends ? METAL_CARDS_DURATION - METAL_CARDS_OUTRO_START : 0;
    const totalCycle = spotlightEnd + outroLen;

    const t = ((timeSec % totalCycle) + totalCycle) % totalCycle;

    const isIntro = useBookends && t < coreStart;
    const isCore = t >= coreStart && t < coreEnd;
    const isSpotlight = useSpotlights && t >= coreEnd && t < spotlightEnd;
    const isOutro = useBookends && t >= spotlightEnd;

    // Preserve 100% of the 148-frame 3D choreography while tempo-locking cleanly across Bars 9–12 (9.057s @ 106 BPM)
    const coreT = isCore
      ? ((t - coreStart) / showcaseLen) * METAL_CARDS_CORE_DURATION
      : METAL_CARDS_CORE_DURATION - 0.001;
    const spotlightTotalT = isSpotlight ? t - coreEnd : 0;
    const spotlightIdx = Math.min(2, Math.floor(spotlightTotalT / METAL_CARDS_SOLO_DURATION)) as 0 | 1 | 2;
    const spotlightLocalT = spotlightTotalT - spotlightIdx * METAL_CARDS_SOLO_DURATION;

    const outroElapsed = isOutro ? t - spotlightEnd : 0;
    const outroFadeTail = isOutro && !useSpotlights && outroElapsed < 0.45;
    const show3DCards = isCore || isSpotlight || outroFadeTail;

    const beatPulse = getTrapBeatPulse(t);
    const choreo = isSpotlight
      ? evaluateSoloSpotlightChoreography(spotlightIdx, spotlightLocalT)
      : evaluateChoreography(coreT);

    // Subtle 106-BPM beat-reactive studio rim glint & radial energy breathe (never distracting)
    if (isSpotlight) {
      choreo.rimBoost += beatPulse * 0.34;
    } else if (isCore && coreT > 0.15) {
      choreo.rimBoost += beatPulse * 0.18;
    }

    // Determine backdrop color accent & intensity per phase
    let backdropPulse = choreo.backdropPulse + (isSpotlight ? beatPulse * 0.16 : isCore ? beatPulse * 0.09 : 0);
    let glowRGB: [number, number, number] = [92, 6, 22]; // Iconic oxblood studio glow for Core 3D showcase
    let secondaryRGB: [number, number, number] = [42, 3, 11];

    if (isIntro) {
      const pIn = smoothstep(clamp01(t / METAL_CARDS_BEAT));
      backdropPulse = lerp(0.28, 0.86, pIn) + beatPulse * 0.16;
      // Warm gold-crimson flash on Beat 2 ("IT'S A LIFESTYLE.")
      if (t >= METAL_CARDS_BEAT && t < METAL_CARDS_BEAT * 2) {
        glowRGB = [132, 92, 24];
      }
    } else if (isSpotlight) {
      // Distinct signature studio lighting mood per card so viewers instantly feel 3 different cards!
      if (spotlightIdx === 0) {
        // Khalas Crew — Crisp Titanium Steel glow
        glowRGB = [86, 102, 126];
        secondaryRGB = [34, 42, 56];
      } else if (spotlightIdx === 1) {
        // Khalas Founders — Rich 24K Champagne Gold glow
        glowRGB = [148, 106, 28];
        secondaryRGB = [62, 16, 18];
      } else {
        // Khalas Black Card — Electric Motorsport Yellow/Carbon glow (Bar 17 Monster Climax!)
        glowRGB = [174, 134, 14];
        secondaryRGB = [56, 46, 10];
      }
    } else if (isOutro) {
      const loopFade = smoothstep(clamp01((outroElapsed - (outroLen - 0.55)) / 0.55));
      const finalSlamLocal = outroElapsed - METAL_CARDS_BAR * 2; // Bar 21 = 4.528s into Outro (Track 45.283s!)
      const slamPulse =
        finalSlamLocal >= 0 && finalSlamLocal < 0.75 ? Math.exp(-finalSlamLocal / 0.24) * 0.48 : 0;
      backdropPulse = (0.76 + (outroElapsed < METAL_CARDS_BAR * 2 ? beatPulse * 0.14 : 0) + slamPulse) * (1 - loopFade);
      if (slamPulse > 0.05) {
        glowRGB = [152, 112, 32];
      }
    }

    // 1. Draw the dark-obsidian studio velvet backdrop
    ctx.save();
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    if (layers.crimsonBackdrop) {
      const pulse = backdropPulse;
      const [r1, g1, b1] = glowRGB;
      const [r2, g2, b2] = secondaryRGB;

      const grad1 = ctx.createRadialGradient(
        width * (isSpotlight ? 0.5 : 0.82),
        height * (isSpotlight ? 0.36 : 0.94),
        width * 0.04,
        width * (isSpotlight ? 0.5 : 0.76),
        height * (isSpotlight ? 0.38 : 0.88),
        height * (isSpotlight ? 0.46 : 0.62),
      );
      grad1.addColorStop(0, `rgba(${r1}, ${g1}, ${b1}, ${(0.82 * pulse).toFixed(3)})`);
      grad1.addColorStop(0.42, `rgba(${Math.round(r1 * 0.55)}, ${Math.round(g1 * 0.55)}, ${Math.round(b1 * 0.55)}, ${(0.52 * pulse).toFixed(3)})`);
      grad1.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad1;
      ctx.fillRect(0, 0, width, height);

      const grad2 = ctx.createRadialGradient(
        width * 0.2,
        height * 0.96,
        width * 0.02,
        width * 0.24,
        height * 0.92,
        height * 0.42,
      );
      grad2.addColorStop(0, `rgba(${r2}, ${g2}, ${b2}, ${(0.48 * pulse).toFixed(3)})`);
      grad2.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad2;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();

    // 2. Render Three.js PBR 3D Cards (Untouched Core Showcase + Solo Card Spotlights)
    if (show3DCards) {
      if (this.webglFailed || !this.renderer) {
        ctx.save();
        ctx.fillStyle = '#e5e7eb';
        ctx.font = '600 18px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('WebGL 3D context unavailable in this browser.', width * 0.5, height * 0.5);
        ctx.restore();
        return;
      }

      const targetW = Math.max(2, Math.round(width));
      const targetH = Math.max(2, Math.round(height));
      if (this.width !== targetW || this.height !== targetH) {
        this.width = targetW;
        this.height = targetH;
        this.renderer.setPixelRatio(1);
        this.renderer.setSize(targetW, targetH, false);
        this.camera.aspect = targetW / targetH;
        this.camera.fov = targetW / targetH > 0.75 ? 42 : 36;
        this.camera.updateProjectionMatrix();
      }

      this.syncTextures(copy, customImages);
      this.syncMaterialFlags(layers);

      this.camera.position.set(0, 0, choreo.cameraZ);
      this.camera.lookAt(0, 0, 0);

      const sweepAngle = layers.studioKeySweep ? choreo.keyAngle : 0.15;
      const keyR = 7.2;
      this.keyLight.position.set(
        Math.sin(sweepAngle) * keyR,
        choreo.keyElev,
        Math.cos(sweepAngle) * keyR,
      );

      // Tint the bottom accent point light per card during Solo Spotlights
      if (isSpotlight) {
        if (spotlightIdx === 0) this.crimsonLight.color.setHex(0xb8c7dc);
        else if (spotlightIdx === 1) this.crimsonLight.color.setHex(0xe2c175);
        else this.crimsonLight.color.setHex(0xfacc15);
      } else {
        this.crimsonLight.color.setHex(0xa31430);
      }

      const tailAlpha = outroFadeTail ? 1 - easeInOutCubic(clamp01(outroElapsed / 0.45)) : 1;
      const masterLum = choreo.lightIntensity * tailAlpha;

      this.keyLight.intensity = 3.35 * masterLum;
      this.rimLight.intensity = 2.15 * masterLum * choreo.rimBoost;
      this.fillLight.intensity = 0.72 * masterLum;
      this.ambientLight.intensity = 0.14 * masterLum;
      this.crimsonLight.intensity = layers.crimsonBackdrop ? 2.6 * masterLum : 0.3 * masterLum;
      this.scene.environmentIntensity = Math.max(0.015, masterLum);

      for (let i = 0; i < 3; i++) {
        const rig = this.rigs[i];
        const pose = choreo.cards[i];
        rig.group.visible = pose.visible;
        if (pose.visible) {
          rig.group.position.set(pose.x, pose.y, pose.z);
          rig.group.rotation.set(pose.rx, pose.ry, pose.rz, 'YXZ');
          rig.group.scale.setScalar(pose.scale);
        }
      }

      this.renderer.render(this.scene, this.camera);
      ctx.save();
      ctx.globalAlpha = tailAlpha;
      ctx.drawImage(this.renderer.domElement, 0, 0, width, height);
      ctx.restore();
    }

    // 3. Render Act 00 High-Energy Intro (0.00s – 2.50s)
    if (isIntro) {
      renderKhalasIntro(ctx, width, height, t, copy);
    }

    // 4. Render Act-Synced Top Heading & Bottom Footer during untouched 9.833s 3D showcase
    if (isCore && layers.headerAndFooter !== false) {
      renderCoreHeaderAndFooter(ctx, width, height, coreT, copy);
    }

    // 5. Render Dedicated 3D Solo Card Spotlights (Crew Free · Founders R499 · Black Card R299/yr)
    if (isSpotlight) {
      renderSoloCardSpotlightOverlay(ctx, width, height, spotlightIdx, spotlightLocalT, copy);
    }

    // 6. Render High-Impact Outro (23.333s – 26.50s)
    if (isOutro) {
      renderKhalasOutro(ctx, width, height, outroElapsed, outroLen, copy);
    }
  }
}

// Unused reference keep-alive for clean timeline exports
void METAL_CARDS_SPOTLIGHT_START;
void METAL_CARDS_CREW_START;
void METAL_CARDS_FOUNDERS_START;
void METAL_CARDS_BLACK_START;

// ============================================================================
// HIGH-ENERGY MOBILE-FIRST 2D MOTION GRAPHICS
// Built for TikTok / Reels / WhatsApp Status: fast kinetic punch, huge text,
// unmistakable 3-card separation, zero clutter.
// ============================================================================

const FONT_SANS = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
const FONT_DISPLAY = '"Archivo", "Plus Jakarta Sans", sans-serif';
const FONT_MONO = '"JetBrains Mono", monospace';

const INK_WHITE = '#FFFFFF';
const INK_SOFT = '#E4E4E7';
const INK_MUTED = '#A1A1AA';
const ACCENT_GOLD = '#E2C175';
const ACCENT_SILVER = '#D4D8E0';
const ACCENT_YELLOW = '#FACC15';

function drawTightText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  trackingPx: number,
  align: 'center' | 'left' | 'right' = 'center',
  maxWidth?: number,
) {
  if (!text) return;
  ctx.textBaseline = 'middle';

  if (Math.abs(trackingPx) < 0.05) {
    ctx.textAlign = align;
    ctx.fillText(text, x, y, maxWidth);
    return;
  }

  let totalW = 0;
  for (let i = 0; i < text.length; i++) {
    totalW += ctx.measureText(text[i]).width;
    if (i < text.length - 1) totalW += trackingPx;
  }

  const fitScale = maxWidth && totalW > maxWidth ? maxWidth / totalW : 1;
  ctx.save();
  if (fitScale < 1) {
    ctx.translate(x, y);
    ctx.scale(fitScale, fitScale);
    ctx.translate(-x, -y);
  }

  let cursorX = x;
  if (align === 'center') cursorX = x - totalW * 0.5;
  else if (align === 'right') cursorX = x - totalW;

  ctx.textAlign = 'left';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    ctx.fillText(ch, cursorX, y);
    cursorX += ctx.measureText(ch).width + trackingPx;
  }
  ctx.restore();
}

function drawClipRevealText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  font: string,
  color: string,
  trackingPx: number,
  enterP: number,
  exitP: number,
  slidePx: number,
  bandHeight: number,
  maxWidth: number,
) {
  const inE = easeOutQuart(clamp01(enterP));
  const outE = easeInOutCubic(clamp01(exitP));
  const alpha = easeOutCubic(clamp01(enterP * 1.6)) * (1 - outE);
  if (alpha <= 0.003) return;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, cy - bandHeight * 0.56, ctx.canvas.width || 4000, bandHeight * 1.16);
  ctx.clip();

  ctx.globalAlpha = clamp01(alpha);
  ctx.font = font;
  ctx.fillStyle = color;

  const yOffset = (1 - inE) * slidePx - outE * slidePx * 0.72;
  drawTightText(ctx, text, cx, cy + yOffset, trackingPx, 'center', maxWidth);
  ctx.restore();
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

interface InlineSpan {
  text: string;
  color: string;
  weight?: number;
  font?: string;
}

function drawInlineSpans(
  ctx: CanvasRenderingContext2D,
  spans: InlineSpan[],
  cx: number,
  cy: number,
  fontSize: number,
  trackingPx: number,
  alpha: number,
  yOffset: number,
  maxWidth: number,
) {
  if (alpha <= 0.003) return;
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  let totalW = 0;
  for (const sp of spans) {
    ctx.font = `${sp.weight ?? 700} ${fontSize.toFixed(1)}px ${sp.font ?? FONT_SANS}`;
    for (let i = 0; i < sp.text.length; i++) {
      totalW += ctx.measureText(sp.text[i]).width;
      if (i < sp.text.length - 1) totalW += trackingPx;
    }
  }

  const fitScale = totalW > maxWidth ? maxWidth / totalW : 1;
  ctx.translate(cx, cy + yOffset);
  if (fitScale < 1) ctx.scale(fitScale, fitScale);

  let cursorX = -totalW * 0.5;
  for (const sp of spans) {
    ctx.font = `${sp.weight ?? 700} ${fontSize.toFixed(1)}px ${sp.font ?? FONT_SANS}`;
    ctx.fillStyle = sp.color;
    for (let i = 0; i < sp.text.length; i++) {
      const ch = sp.text[i];
      ctx.fillText(ch, cursorX, 0);
      cursorX += ctx.measureText(ch).width + trackingPx;
    }
  }
  ctx.restore();
}

/**
 * ACT 00 — High-Energy Kinetic Slam Intro (0.00s – 2.264s · Bar 8 @ 106 BPM)
 * Beat 1 (0.000–0.566s): "MORE THAN / FITMENT." (impact punch-scale)
 * Beat 2 (0.566–1.132s): "IT'S A / LIFESTYLE." (gold punch-scale + diagonal light flash)
 * Beats 3–4 (1.132–2.264s): "KHALAS / 3 CARDS. 1 CLUB." + 3 rhythmic card bars lighting up on eighth-notes
 * exiting cleanly right through the track's pre-drop silence dip so Founders SLAMS IN ON THE 18.11s MAIN DROP!
 */
function renderKhalasIntro(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  copy: MetalCardsCustomCopy,
) {
  const u = Math.min(width / 720, height / 1280);
  const cx = width * 0.5;
  const cy = height * 0.5;
  const maxTextW = width * 0.88;
  const beat1End = METAL_CARDS_BEAT; // 0.566s
  const beat2End = METAL_CARDS_BEAT * 2; // 1.132s

  // ---------------- BEAT 1: 0.000s – 0.566s (Bar 8 Beat 1) ----------------
  if (t < beat1End) {
    const p = clamp01(t / 0.22);
    const punchScale = lerp(1.18, 1.0, easeOutQuart(p));
    const flashAlpha = (1 - easeOutCubic(clamp01(t / 0.16))) * 0.16;

    if (flashAlpha > 0.005) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(punchScale, punchScale);
    ctx.translate(-cx, -cy);

    ctx.font = `700 ${(46 * u).toFixed(1)}px ${FONT_SANS}`;
    ctx.fillStyle = INK_MUTED;
    drawTightText(ctx, 'MORE THAN', cx, cy - 58 * u, 2 * u, 'center', maxTextW);

    ctx.font = `800 ${(106 * u).toFixed(1)}px ${FONT_DISPLAY}`;
    ctx.fillStyle = INK_WHITE;
    drawTightText(ctx, 'FITMENT.', cx, cy + 28 * u, -2.5 * u, 'center', maxTextW);
    ctx.restore();
    return;
  }

  // ---------------- BEAT 2: 0.566s – 1.132s (Bar 8 Beat 2) ----------------
  if (t < beat2End) {
    const lt = t - beat1End;
    const p = clamp01(lt / 0.22);
    const punchScale = lerp(1.18, 1.0, easeOutQuart(p));

    // Fast diagonal kinetic light streak across frame
    const streakP = clamp01(lt / 0.32);
    if (streakP < 0.98) {
      ctx.save();
      const sx = lerp(-width * 0.6, width * 1.6, easeOutCubic(streakP));
      const g = ctx.createLinearGradient(sx - 120 * u, 0, sx + 120 * u, height);
      g.addColorStop(0, 'rgba(226, 193, 117, 0)');
      g.addColorStop(0.5, 'rgba(226, 193, 117, 0.24)');
      g.addColorStop(1, 'rgba(226, 193, 117, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(punchScale, punchScale);
    ctx.translate(-cx, -cy);

    ctx.font = `700 ${(46 * u).toFixed(1)}px ${FONT_SANS}`;
    ctx.fillStyle = INK_WHITE;
    drawTightText(ctx, "IT'S A", cx, cy - 58 * u, 2 * u, 'center', maxTextW);

    ctx.font = `800 ${(102 * u).toFixed(1)}px ${FONT_DISPLAY}`;
    ctx.fillStyle = ACCENT_GOLD;
    drawTightText(ctx, 'LIFESTYLE.', cx, cy + 28 * u, -2.2 * u, 'center', maxTextW);
    ctx.restore();
    return;
  }

  // ---------------- BEATS 3–4: 1.132s – 2.264s ("KHALAS · 3 CARDS. 1 CLUB.") ----------------
  const lt = t - beat2End;
  const remDur = METAL_CARDS_INTRO_DURATION - beat2End; // 1.132s
  const exitP = clamp01((lt - (remDur - 0.28)) / 0.27);
  const alpha = 1 - easeInOutCubic(exitP);
  if (alpha <= 0.003) return;

  const slamScale =
    lerp(1.15, 1.0, easeOutQuart(clamp01(lt / 0.24))) * lerp(1.0, 0.92, easeInOutCubic(exitP));
  const brandText = (copy.brandName || 'KHALAS').trim().toUpperCase();
  const subText = (copy.introSubtitle || '3 Cards. 1 Club.').trim().toUpperCase();

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.scale(slamScale, slamScale);
  ctx.translate(-cx, -cy);

  // Massive Brand Impact
  ctx.font = `800 ${(116 * u).toFixed(1)}px ${FONT_DISPLAY}`;
  ctx.fillStyle = INK_WHITE;
  drawTightText(ctx, brandText, cx, cy - 44 * u, -2.8 * u, 'center', maxTextW);

  // Clear punchy 3-card announcement
  const subIn = easeOutQuart(clamp01((lt - 0.1) / 0.24));
  ctx.save();
  ctx.globalAlpha = alpha * subIn;
  ctx.font = `800 ${(36 * u).toFixed(1)}px ${FONT_SANS}`;
  ctx.fillStyle = ACCENT_GOLD;
  drawTightText(ctx, subText, cx, cy + 44 * u, 1.8 * u, 'center', maxTextW);
  ctx.restore();

  // Rhythmic 1-2-3 Card Indicator Chips (CREW · FOUNDERS · BLACK) lighting up on eighth-note subdivisions
  const chipSpecs = [
    { label: 'CREW', color: ACCENT_SILVER, delay: 0.14 },
    { label: 'FOUNDERS', color: ACCENT_GOLD, delay: 0.28 },
    { label: 'BLACK', color: ACCENT_YELLOW, delay: 0.42 },
  ];
  const chipW = 166 * u;
  const chipGap = 16 * u;
  const totalRowW = chipW * 3 + chipGap * 2;
  const rowLeft = cx - totalRowW * 0.5;
  const barY = cy + 122 * u;

  for (let i = 0; i < chipSpecs.length; i++) {
    const c = chipSpecs[i];
    const cp = easeOutQuart(clamp01((lt - c.delay) / 0.2));
    if (cp <= 0.01) continue;
    const x0 = rowLeft + i * (chipW + chipGap);
    const yOff = (1 - cp) * 18 * u;

    ctx.save();
    ctx.globalAlpha = alpha * cp;
    ctx.fillStyle = c.color;
    drawRoundedRectPath(ctx, x0, barY + yOff, chipW, 7 * u, 3.5 * u);
    ctx.fill();

    ctx.font = `700 ${(19 * u).toFixed(1)}px ${FONT_MONO}`;
    ctx.fillStyle = c.color;
    drawTightText(ctx, c.label, x0 + chipW * 0.5, barY + 30 * u + yOff, 1.2 * u, 'center', chipW);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * ACT-SYNCED TOP HEADING & BOTTOM FOOTER DURING THE UNTOUCHED 9.833s 3D SHOWCASE
 * Builds hype & clarity without ever jumbling the 3 prices together!
 */
function renderCoreHeaderAndFooter(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  coreT: number,
  copy: MetalCardsCustomCopy,
) {
  const u = Math.min(width / 720, height / 1280);
  const cx = width * 0.5;
  const maxTextW = width * 0.88;

  let chStart = 0;
  let chEnd = 3.53;
  let topLabel = `${(copy.brandName || 'KHALAS').trim().toUpperCase()} CARD HOLDERS`;
  let topLabelColor = ACCENT_GOLD;
  let topHeadline = '3 Distinct Cards.';
  let footSub = 'Real metal. Digital passes. Bay QR.';
  let footSpans: InlineSpan[] = [
    { text: 'Crew', color: ACCENT_SILVER, weight: 800 },
    { text: '  ·  ', color: 'rgba(161, 161, 170, 0.55)', weight: 500 },
    { text: 'Founders', color: ACCENT_GOLD, weight: 800 },
    { text: '  ·  ', color: 'rgba(161, 161, 170, 0.55)', weight: 500 },
    { text: 'Black Card', color: ACCENT_YELLOW, weight: 800 },
  ];

  if (coreT >= 3.53 && coreT < 7.07) {
    chStart = 3.53;
    chEnd = 7.07;
    topLabel = 'FRONT & BACK';
    topLabelColor = ACCENT_YELLOW;
    topHeadline = 'Scan In The Bay.';
    footSub = 'Your car & benefits on one QR.';
    footSpans = [
      { text: 'Tap', color: INK_WHITE, weight: 800 },
      { text: '  ·  ', color: 'rgba(161, 161, 170, 0.55)', weight: 500 },
      { text: 'Scan', color: ACCENT_GOLD, weight: 800 },
      { text: '  ·  ', color: 'rgba(161, 161, 170, 0.55)', weight: 500 },
      { text: 'Claim Perks', color: ACCENT_YELLOW, weight: 800 },
    ];
  } else if (coreT >= 7.07) {
    chStart = 7.07;
    chEnd = METAL_CARDS_CORE_DURATION;
    topLabel = 'WHICH ONE IS YOURS?';
    topLabelColor = ACCENT_GOLD;
    topHeadline = 'Meet All 3 Cards.';
    footSub = 'Next: every card, price & perk.';
    footSpans = [
      { text: '01 Crew', color: ACCENT_SILVER, weight: 700 },
      { text: '  ·  ', color: 'rgba(161, 161, 170, 0.55)', weight: 500 },
      { text: '02 Founders', color: ACCENT_GOLD, weight: 700 },
      { text: '  ·  ', color: 'rgba(161, 161, 170, 0.55)', weight: 500 },
      { text: '03 Black', color: ACCENT_YELLOW, weight: 700 },
    ];
  }

  const localT = coreT - chStart;
  const remT = chEnd - coreT;
  const inDelay = chStart === 0 ? 0.16 : 0.08;
  const enterP = clamp01((localT - inDelay) / 0.34);
  const exitP = clamp01(1 - remT / 0.24);

  if (enterP <= 0.002 || exitP >= 0.998) return;

  // ---------------- TOP HEADING (Safe Zone: y = 7% – 16.5%) ----------------
  drawClipRevealText(
    ctx,
    topLabel,
    cx,
    height * 0.082,
    `600 ${(22 * u).toFixed(1)}px ${FONT_MONO}`,
    topLabelColor,
    2.8 * u,
    enterP,
    exitP,
    18 * u,
    34 * u,
    maxTextW,
  );

  drawClipRevealText(
    ctx,
    topHeadline,
    cx,
    height * 0.136,
    `800 ${(56 * u).toFixed(1)}px ${FONT_DISPLAY}`,
    INK_WHITE,
    -1.4 * u,
    clamp01((localT - (inDelay + 0.05)) / 0.36),
    exitP,
    34 * u,
    74 * u,
    maxTextW,
  );

  // ---------------- BOTTOM FOOTER (Safe Zone: y = 85% – 93.5%) ----------------
  const footP = clamp01((localT - (inDelay + 0.07)) / 0.36);
  const footInE = easeOutQuart(footP);
  const footOutE = easeInOutCubic(exitP);
  const footAlpha = easeOutCubic(clamp01(footP * 1.5)) * (1 - footOutE);
  const footSlide = (1 - footInE) * 26 * u - footOutE * 18 * u;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, height * 0.87 - 28 * u, width, 56 * u);
  ctx.clip();
  drawInlineSpans(
    ctx,
    footSpans,
    cx,
    height * 0.87,
    32 * u,
    -0.4 * u,
    footAlpha,
    footSlide,
    maxTextW,
  );
  ctx.restore();

  drawClipRevealText(
    ctx,
    footSub,
    cx,
    height * 0.918,
    `500 ${(25 * u).toFixed(1)}px ${FONT_SANS}`,
    INK_MUTED,
    -0.2 * u,
    clamp01((localT - (inDelay + 0.12)) / 0.36),
    exitP,
    20 * u,
    38 * u,
    maxTextW,
  );
}

interface SoloSpotlightSpec {
  stepTag: string;
  cardTitle: string;
  priceMain: string;
  priceSub: string;
  accent: string;
  titleColor: string;
  perks: [string, string][]; // [bold headline, crisp detail]
}

const SOLO_SPOTLIGHT_SPECS: [SoloSpotlightSpec, SoloSpotlightSpec, SoloSpotlightSpec] = [
  {
    stepTag: 'CARD 01 OF 03 · DIGITAL',
    cardTitle: 'KHALAS CREW',
    priceMain: 'FREE',
    priceSub: 'Digital Pass · No Limit',
    accent: ACCENT_SILVER,
    titleColor: INK_WHITE,
    perks: [
      ['Your own Crew number', 'Instant digital pass on your phone'],
      ['Car profile & club voting', 'Car of the Month, drops & comps'],
      ['Apply to be filmed', 'No plastic · No app store needed'],
    ],
  },
  {
    stepTag: 'CARD 02 OF 03 · LIMITED',
    cardTitle: 'FOUNDERS',
    priceMain: 'R499',
    priceSub: 'First Year · 1 000 Only',
    accent: ACCENT_GOLD,
    titleColor: ACCENT_GOLD,
    perks: [
      ['Only 1 000 ever made', 'Numbered 0001–1000 · Never repeated'],
      ['Black metal + digital card', '24K gold engraving & founders pack'],
      ['All Black Card bay perks', 'First 12 months + early access drops'],
    ],
  },
  {
    stepTag: 'CARD 03 OF 03 · ANNUAL',
    cardTitle: 'BLACK CARD',
    priceMain: 'R299/yr',
    priceSub: 'Just 82c a day · Renewing',
    accent: ACCENT_YELLOW,
    titleColor: ACCENT_YELLOW,
    perks: [
      ['Physical + digital card', 'Staff scan your QR right in the bay'],
      ['Workshop perks & pricing', 'Member-only value every visit'],
      ['Priority access & drops', 'Renews every 12 months'],
    ],
  },
];

/**
 * ACTS 05, 06, 07 — Dedicated Individual 3D Card Spotlight Overlays
 * Displays ONLY ONE card at a time with its unmistakable Name, giant Price,
 * and 3 big mobile-readable perks + live 3-segment progress bar.
 */
function renderSoloCardSpotlightOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  spotlightIdx: 0 | 1 | 2,
  localT: number,
  copy: MetalCardsCustomCopy,
) {
  void copy;
  const dur = METAL_CARDS_SOLO_DURATION;
  const spec = SOLO_SPOTLIGHT_SPECS[spotlightIdx];
  const u = Math.min(width / 720, height / 1280);
  const cx = width * 0.5;
  const maxTextW = width * 0.88;

  const exitP = clamp01((localT - (dur - 0.3)) / 0.28);
  const masterExit = 1 - easeInOutCubic(exitP);
  if (masterExit <= 0.003) return;

  // ---------------- 1. TOP CARD IDENTITY (y = 6.5% – 18%) ----------------
  drawClipRevealText(
    ctx,
    spec.stepTag,
    cx,
    height * 0.078,
    `600 ${(22 * u).toFixed(1)}px ${FONT_MONO}`,
    spec.accent,
    2.6 * u,
    clamp01((localT - 0.04) / 0.28),
    exitP,
    18 * u,
    34 * u,
    maxTextW,
  );

  drawClipRevealText(
    ctx,
    spec.cardTitle,
    cx,
    height * 0.138,
    `800 ${(64 * u).toFixed(1)}px ${FONT_DISPLAY}`,
    spec.titleColor,
    -1.6 * u,
    clamp01((localT - 0.08) / 0.32),
    exitP,
    38 * u,
    84 * u,
    maxTextW,
  );

  // ---------------- 2. BIG PRICE CALLOUT RIGHT BELOW 3D CARD (y = 55.5%) ----------------
  const priceIn = clamp01((localT - 0.16) / 0.34);
  const priceEase = easeOutQuart(priceIn);
  const priceAlpha = easeOutCubic(clamp01(priceIn * 1.5)) * masterExit;

  if (priceAlpha > 0.003) {
    const priceY = height * 0.558;
    const priceScale = lerp(1.12, 1.0, priceEase);

    ctx.save();
    ctx.globalAlpha = priceAlpha;
    ctx.translate(cx, priceY);
    ctx.scale(priceScale, priceScale);
    ctx.translate(-cx, -priceY);

    // Big impact price + sub-tag centered cleanly
    ctx.font = `800 ${(68 * u).toFixed(1)}px ${FONT_DISPLAY}`;
    ctx.fillStyle = spec.accent === ACCENT_SILVER ? INK_WHITE : spec.accent;
    drawTightText(ctx, spec.priceMain, cx, priceY - 12 * u, -1.6 * u, 'center', maxTextW);

    ctx.font = `600 ${(26 * u).toFixed(1)}px ${FONT_SANS}`;
    ctx.fillStyle = INK_SOFT;
    drawTightText(ctx, spec.priceSub, cx, priceY + 38 * u, 0.2 * u, 'center', maxTextW);
    ctx.restore();
  }

  // ---------------- 3. THREE BIG MOBILE-READABLE PERK ROWS (y = 65% – 87%) ----------------
  const listW = width * 0.86;
  const listLeft = (width - listW) * 0.5;
  const startY = height * 0.658;
  const rowStep = height * 0.082;

  for (let i = 0; i < spec.perks.length; i++) {
    const [headline, detail] = spec.perks[i];
    // Lock each perk entrance to the 106-BPM beat grid (Beat 1.5, Beat 2.5, Beat 3.5)
    const pDelay = METAL_CARDS_BEAT * 0.5 + i * METAL_CARDS_BEAT;
    const rp = clamp01((localT - pDelay) / 0.32);
    if (rp <= 0.002) continue;

    const rEase = easeOutQuart(rp);
    const rAlpha = easeOutCubic(clamp01(rp * 1.5)) * masterExit;
    const slideX = (1 - rEase) * 44 * u;
    const rowY = startY + i * rowStep;

    ctx.save();
    ctx.globalAlpha = rAlpha;

    // Bright signature vertical accent bar
    const barW = 6 * u;
    const barH = 54 * u;
    ctx.fillStyle = spec.accent;
    drawRoundedRectPath(ctx, listLeft + slideX, rowY - barH * 0.5, barW, barH, 3 * u);
    ctx.fill();

    // Big bold benefit headline (30px on 720p = 15px bold on mobile!)
    const textX = listLeft + 24 * u + slideX;
    const textMaxW = listW - 28 * u;
    ctx.font = `700 ${(31 * u).toFixed(1)}px ${FONT_SANS}`;
    ctx.fillStyle = INK_WHITE;
    drawTightText(ctx, headline, textX, rowY - 14 * u, -0.5 * u, 'left', textMaxW);

    // Crisp readable sub-detail (22px on 720p = 11px on mobile!)
    ctx.font = `500 ${(22 * u).toFixed(1)}px ${FONT_SANS}`;
    ctx.fillStyle = INK_MUTED;
    drawTightText(ctx, detail, textX, rowY + 19 * u, -0.1 * u, 'left', textMaxW);

    ctx.restore();
  }

  // ---------------- 4. LIVE 3-CARD PROGRESS BAR (y = 93.5%) ----------------
  const segCount = 3;
  const barTotalW = width * 0.72;
  const segGap = 14 * u;
  const segW = (barTotalW - segGap * (segCount - 1)) / segCount;
  const barH = 6 * u;
  const barLeft = cx - barTotalW * 0.5;
  const barY = height * 0.935;
  const segColors = [ACCENT_SILVER, ACCENT_GOLD, ACCENT_YELLOW];

  ctx.save();
  for (let i = 0; i < segCount; i++) {
    const sx = barLeft + i * (segW + segGap);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    drawRoundedRectPath(ctx, sx, barY, segW, barH, barH * 0.5);
    ctx.fill();

    let fillRatio = 0;
    if (i < spotlightIdx) fillRatio = 1;
    else if (i === spotlightIdx) fillRatio = clamp01(localT / dur);

    if (fillRatio > 0.01) {
      ctx.fillStyle = segColors[i];
      drawRoundedRectPath(ctx, sx, barY, Math.max(barH, segW * fillRatio), barH, barH * 0.5);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * ACT 08 — High-Impact Mobile-First Outro (24.906s – 30.750s · Bars 19–21)
 * - Bar 19 Beats 1–3 (0.00s, 0.566s, 1.132s): 3-card recap rows slam in on the beat
 * - Bar 20 Beat 1 (2.264s): Solid white "Join the Crew" CTA + khalas.co.za slam in
 * - Bar 21 Beat 1 (4.528s = Track 45.283s REAL FINAL SLAM): Kinetic impact punch + natural cymbal ring-out
 */
function renderKhalasOutro(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  elapsed: number,
  outroDur: number,
  copy: MetalCardsCustomCopy,
) {
  const u = Math.min(width / 720, height / 1280);
  const cx = width * 0.5;
  const maxTextW = width * 0.86;

  const loopOut = clamp01((elapsed - (outroDur - 0.52)) / 0.52);
  const endFade = 1 - easeInOutCubic(loopOut);
  if (endFade <= 0.002) return;

  // Bar 21 (4.528s into Outro = Track 45.283s REAL FINAL TRAP SLAM + "YEAH!")
  const finalSlamLocal = elapsed - METAL_CARDS_BAR * 2;
  const finalSlamBump =
    finalSlamLocal >= 0 && finalSlamLocal < 0.65 ? Math.exp(-finalSlamLocal / 0.16) : 0;

  if (finalSlamBump > 0.02) {
    ctx.save();
    ctx.fillStyle = `rgba(226, 193, 117, ${(finalSlamBump * 0.14 * endFade).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // 1. Bold Top Lockup
  const slamScale =
    lerp(1.12, 1.0, easeOutQuart(clamp01(elapsed / 0.26))) * (1 + finalSlamBump * 0.045);
  ctx.save();
  ctx.translate(cx, height * 0.155);
  ctx.scale(slamScale, slamScale);
  ctx.translate(-cx, -height * 0.155);
  drawClipRevealText(
    ctx,
    (copy.brandName || 'KHALAS').trim().toUpperCase(),
    cx,
    height * 0.155,
    `800 ${(80 * u).toFixed(1)}px ${FONT_DISPLAY}`,
    INK_WHITE,
    -2.2 * u,
    clamp01(elapsed / 0.28),
    loopOut,
    40 * u,
    98 * u,
    maxTextW,
  );
  ctx.restore();

  drawClipRevealText(
    ctx,
    (copy.networkLabel || 'It pays to belong.').trim(),
    cx,
    height * 0.225,
    `700 ${(34 * u).toFixed(1)}px ${FONT_SANS}`,
    ACCENT_GOLD,
    -0.6 * u,
    clamp01((elapsed - 0.14) / 0.32),
    loopOut,
    24 * u,
    50 * u,
    maxTextW,
  );

  // 2. Crystal-Clear 3-Card Recap List (slams in on Bar 19 Beats 1, 2, 3!)
  const rows = [
    {
      name: '01 · Crew',
      detail: 'Digital pass · No limit',
      price: 'Free',
      accent: ACCENT_SILVER,
      nameColor: INK_WHITE,
      priceColor: INK_WHITE,
      delay: 0.08,
    },
    {
      name: '02 · Founders',
      detail: 'Black metal · 1 000 only',
      price: 'R499',
      accent: ACCENT_GOLD,
      nameColor: ACCENT_GOLD,
      priceColor: ACCENT_GOLD,
      delay: METAL_CARDS_BEAT, // 0.566s (Beat 2)
    },
    {
      name: '03 · Black Card',
      detail: 'Physical + digital · Annual',
      price: 'R299/yr',
      accent: ACCENT_YELLOW,
      nameColor: ACCENT_YELLOW,
      priceColor: INK_WHITE,
      delay: METAL_CARDS_BEAT * 2, // 1.132s (Beat 3)
    },
  ];

  const listW = width * 0.84;
  const listLeft = (width - listW) * 0.5;
  const listRight = listLeft + listW;
  const rowStartY = height * 0.305;
  const rowH = height * 0.112;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rp = clamp01((elapsed - row.delay) / 0.34);
    if (rp <= 0.002) continue;

    const easeR = easeOutQuart(rp);
    const alpha = endFade * easeOutCubic(clamp01(rp * 1.5));
    const slideY = (1 - easeR) * 22 * u;
    const rowTop = rowStartY + i * rowH;
    const rowMidY = rowTop + rowH * 0.5 + slideY;

    ctx.save();
    ctx.globalAlpha = alpha;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(listLeft, rowTop, listW * easeR, Math.max(1, 1.2 * u));

    const tickW = 6 * u;
    const tickH = 52 * u;
    ctx.fillStyle = row.accent;
    drawRoundedRectPath(ctx, listLeft, rowMidY - tickH * 0.5, tickW, tickH, 3 * u);
    ctx.fill();

    const textX = listLeft + 24 * u;
    ctx.font = `700 ${(35 * u).toFixed(1)}px ${FONT_SANS}`;
    ctx.fillStyle = row.nameColor;
    drawTightText(ctx, row.name, textX, rowMidY - 14 * u, -0.7 * u, 'left', listW * 0.6);

    ctx.font = `500 ${(22 * u).toFixed(1)}px ${FONT_SANS}`;
    ctx.fillStyle = INK_MUTED;
    drawTightText(ctx, row.detail, textX, rowMidY + 20 * u, -0.2 * u, 'left', listW * 0.62);

    ctx.font = `800 ${(42 * u).toFixed(1)}px ${FONT_DISPLAY}`;
    ctx.fillStyle = row.priceColor;
    drawTightText(ctx, row.price, listRight, rowMidY, -1.0 * u, 'right', listW * 0.36);

    ctx.restore();
  }

  const lastDivP = easeOutQuart(clamp01((elapsed - METAL_CARDS_BEAT * 2.4) / 0.34));
  if (lastDivP > 0.01) {
    ctx.save();
    ctx.globalAlpha = endFade * lastDivP;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(listLeft, rowStartY + rows.length * rowH, listW * lastDivP, Math.max(1, 1.2 * u));
    ctx.restore();
  }

  // 3. Solid Crisp High-Contrast CTA Button ("Join the Crew") — punches in on Bar 20 (2.264s) & bumps on Bar 21 slam!
  const ctaDelay = METAL_CARDS_BAR; // 2.264s (Bar 20 Beat 1)
  const ctaP = clamp01((elapsed - ctaDelay) / 0.34);
  if (ctaP > 0.002) {
    const easeC = easeOutQuart(ctaP);
    const ctaAlpha = endFade * easeOutCubic(clamp01(ctaP * 1.5));
    const ctaW = listW;
    const ctaH = 84 * u;
    const ctaX = cx - ctaW * 0.5;
    const ctaCenterY = height * 0.745 + (1 - easeC) * 24 * u;
    const ctaScale = lerp(1.06, 1.0, easeC) * (1 + finalSlamBump * 0.05);

    ctx.save();
    ctx.globalAlpha = ctaAlpha;
    ctx.translate(cx, ctaCenterY);
    ctx.scale(ctaScale, ctaScale);
    ctx.translate(-cx, -ctaCenterY);

    ctx.fillStyle = finalSlamBump > 0.12 ? ACCENT_GOLD : INK_WHITE;
    drawRoundedRectPath(ctx, ctaX, ctaCenterY - ctaH * 0.5, ctaW, ctaH, 14 * u);
    ctx.fill();

    ctx.font = `800 ${(34 * u).toFixed(1)}px ${FONT_SANS}`;
    ctx.fillStyle = '#09090B';
    drawTightText(
      ctx,
      (copy.outroCta || 'Join the Crew').trim(),
      cx,
      ctaCenterY,
      -0.6 * u,
      'center',
      ctaW * 0.88,
    );
    ctx.restore();
  }

  // 4. Frictionless Note + Website (lands cleanly right after CTA on Bar 20 Beat 2)
  drawClipRevealText(
    ctx,
    'No app store · Digital card on the spot',
    cx,
    height * 0.838,
    `500 ${(24 * u).toFixed(1)}px ${FONT_SANS}`,
    INK_MUTED,
    -0.2 * u,
    clamp01((elapsed - (ctaDelay + 0.18)) / 0.34),
    loopOut,
    18 * u,
    38 * u,
    maxTextW,
  );

  drawClipRevealText(
    ctx,
    (copy.outroWebsite || 'khalas.co.za').trim(),
    cx,
    height * 0.896,
    `700 ${(34 * u).toFixed(1)}px ${FONT_SANS}`,
    INK_WHITE,
    0.4 * u,
    clamp01((elapsed - (ctaDelay + 0.32)) / 0.34),
    loopOut,
    20 * u,
    48 * u,
    maxTextW,
  );
}

let singletonEngine: MetalCardsWebGLEngine | null = null;

function getEngine(): MetalCardsWebGLEngine {
  if (!singletonEngine) {
    singletonEngine = new MetalCardsWebGLEngine();
  }
  return singletonEngine;
}

export function renderMetalCardsFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layers: MetalCardsLayerFlags = DEFAULT_METAL_CARDS_LAYERS,
  copy: MetalCardsCustomCopy = DEFAULT_METAL_CARDS_COPY,
  customImages?: MetalCardsImages,
) {
  getEngine().renderTo2DCanvas(ctx, width, height, timeSec, layers, copy, customImages);
}
