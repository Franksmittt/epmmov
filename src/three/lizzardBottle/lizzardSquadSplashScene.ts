import * as THREE from 'three';
import {
  createLizzardBottle,
  LIZZARD_FINISHES,
  LizzardBottleRig,
  LizzardFinishId,
  LizzardFinishSpec,
} from './lizzardBottleGeometry';
import { createLizzardTextures, LizzardTextureBundle } from './lizzardTextures';
import { SQUAD_SPLASH_DURATION } from '../../audio/lizzardEditorialAudio';
import { CommercialActMeta } from './lizzardCommercialScene';

export const LIZZARD_SQUAD_SPLASH_ACTS: CommercialActMeta[] = [
  {
    id: 1,
    title: 'Tumble Drop & 5-Flask V-Lineup',
    subtitle: '0.00s–1.54s · Tumbling bounce-in resolving into symmetrical 5-colorway V-formation',
    startSec: 0.0,
    endSec: 1.54,
    cameraNote: 'Clean studio sweep · all 5 real Lizzard finishes locking behind center hero',
  },
  {
    id: 2,
    title: 'Foreground Lens Wipe',
    subtitle: '1.54s–1.85s · High-speed foreground flask whip-wipe clearing the stage',
    startSec: 1.54,
    endSec: 1.85,
    cameraNote: '180° shutter motion-blur wipe left-to-right across the lens',
  },
  {
    id: 3,
    title: 'Zero-G Trio & Drop-Out',
    subtitle: '1.85s–3.55s · Weightless floating trio gliding together before dropping out on beat',
    startSec: 1.85,
    endSec: 3.55,
    cameraNote: 'Slow-motion tilted suspension · snappy beat drop-out at 3.42s',
  },
  {
    id: 4,
    title: 'Kinetic Drop-Stack Carousel',
    subtitle: '3.63s–4.92s · High-speed slams & lateral whip-spins cycling through the lineup',
    startSec: 3.63,
    endSec: 4.92,
    cameraNote: 'Rapid drop-ins, spin-whips, and vertical impact slam into center lock',
  },
  {
    id: 5,
    title: 'Beat-Synced Colorway Strobe',
    subtitle: '4.92s–6.18s · 200ms tilted hard cuts flashing all 5 Lizzard colorways on the beat',
    startSec: 4.92,
    endSec: 6.18,
    cameraNote: 'Exact 5.17 / 5.37 / 5.57 / 5.77s strobe cuts · whip-left exit at 6.08s',
  },
  {
    id: 6,
    title: 'Wipe-Reveal 5-Flask Lock',
    subtitle: '6.18s–7.57s · Foreground flask races left-to-right unveiling all 5 standing flasks',
    startSec: 6.18,
    endSec: 7.57,
    cameraNote: 'Classic motion-design wipe-reveal · crisp 5-flask lineup freeze at 6.95s',
  },
  {
    id: 7,
    title: 'Electric Lime Hero Rise',
    subtitle: '7.57s–9.27s · Hard cut to vibrant electric-lime halo · monumental diagonal rise',
    startSec: 7.57,
    endSec: 9.27,
    cameraNote: 'Low-angle tilted hero climb into bold close-up lock on the beat',
  },
  {
    id: 8,
    title: 'Zoom-Out & Electric Hero Finale',
    subtitle: '9.27s–11.07s · Hero zoom-out locking clean inside the radiant electric-lime halo',
    startSec: 9.27,
    endSec: SQUAD_SPLASH_DURATION,
    cameraNote: 'Smooth pull-back with 10.05s beat punch & crisp slow-motion hero hold',
  },
];

export function getSquadSplashActForTime(t: number): CommercialActMeta {
  const clamped = Math.max(0, Math.min(SQUAD_SPLASH_DURATION - 0.001, t));
  for (let i = LIZZARD_SQUAD_SPLASH_ACTS.length - 1; i >= 0; i--) {
    if (clamped >= LIZZARD_SQUAD_SPLASH_ACTS[i].startSec) {
      return LIZZARD_SQUAD_SPLASH_ACTS[i];
    }
  }
  return LIZZARD_SQUAD_SPLASH_ACTS[0];
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
function seg(t: number, t0: number, t1: number): number {
  return clamp01((t - t0) / Math.max(0.0001, t1 - t0));
}
function easeOutCubic(t: number): number {
  const u = clamp01(t);
  return 1 - Math.pow(1 - u, 3);
}
function easeOutQuart(t: number): number {
  const u = clamp01(t);
  return 1 - Math.pow(1 - u, 4);
}
function easeInCubic(t: number): number {
  const u = clamp01(t);
  return u * u * u;
}
function easeInOutCubic(t: number): number {
  const u = clamp01(t);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}
function easeOutBack(t: number, overshoot = 1.45): number {
  const u = clamp01(t) - 1;
  return 1 + (overshoot + 1) * u * u * u + overshoot * u * u;
}

/**
 * Balanced High-Key Product Studio PMREM:
 * - Clean tall vertical softboxes on both flanks for crisp cylindrical specular bands on matte powder-coat
 * - Dark negative-fill strips to preserve deep velvet shadows on Matte Black & sculptural depth on light ombres
 * - Overhead beauty softbox for glossy golden liquid reflections during the Act 8 splash climax
 */
function buildSquadStudioEnv(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#2a2e33');

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const addPanel = (
    w: number,
    h: number,
    pos: [number, number, number],
    look: [number, number, number],
    hex: string,
    intensity: number
  ) => {
    const g = new THREE.PlaneGeometry(w, h);
    const m = new THREE.MeshBasicMaterial({
      color: new THREE.Color(hex).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(...pos);
    mesh.lookAt(...look);
    envScene.add(mesh);
    geos.push(g);
    mats.push(m);
  };

  // Tall right-front main softbox
  addPanel(5.2, 18.0, [7.2, 3.5, 6.8], [0, 2.5, 0], '#ffffff', 3.6);
  // Crisp left fill strip
  addPanel(4.0, 17.0, [-7.8, 3.2, 5.2], [0, 2.5, 0], '#f2f6fb', 2.5);
  // Left & right back-rim kickers (define sharp silhouette edges on dark & vibrant finishes)
  addPanel(2.6, 17.0, [-8.2, 3.0, -4.5], [0, 2.5, 0], '#ffffff', 3.4);
  addPanel(2.6, 17.0, [8.2, 3.0, -4.5], [0, 2.5, 0], '#ffffff', 3.4);
  // Overhead hero canopy
  addPanel(10.0, 8.0, [0, 12.5, 2.5], [0, 2.0, 0], '#ffffff', 2.8);
  // Strategic dark negative-fill pillars for authentic studio contrast
  addPanel(4.0, 17.0, [-3.8, 2.5, 7.6], [0, 2.5, 0], '#060709', 1.0);
  addPanel(3.2, 17.0, [4.2, 2.5, -7.2], [0, 2.5, 0], '#060709', 1.0);
  // Soft bright bounce underneath
  addPanel(14.0, 14.0, [0, -9.0, 2.0], [0, 0, 0], '#d5d9dd', 1.5);

  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
  return rt;
}


interface FlaskActor {
  pivot: THREE.Group;
  rig: LizzardBottleRig;
}

/** Resolves 5 distinct real Lizzard finishes with the chosen heroFinish placed in slot 2 (Center Hero). */
function resolveSquadFinishes(heroFinishId: LizzardFinishId): LizzardFinishSpec[] {
  const byId = (id: LizzardFinishId) =>
    LIZZARD_FINISHES.find((f) => f.id === id) ?? LIZZARD_FINISHES[0];

  // Default signature lineup matching the 5 chromatic roles:
  // Far Left: Olive Green | Inner Left: Pastel Ombre | Center Hero: Matte Black | Inner Right: Ocean Blue | Far Right: Hot Pink
  const baseOrder: LizzardFinishId[] = [
    'olive-green',
    'pastel-ombre',
    'matte-black',
    'ocean-blue',
    'hot-pink',
  ];

  const existingIdx = baseOrder.indexOf(heroFinishId);
  if (existingIdx === 2) {
    return baseOrder.map(byId);
  }
  if (existingIdx >= 0) {
    const swapped = [...baseOrder];
    swapped[existingIdx] = 'matte-black';
    swapped[2] = heroFinishId;
    return swapped.map(byId);
  }
  // E.g. 'charcoal-ombre' takes Center Hero while the 4 distinct flanks frame it!
  const custom = [...baseOrder];
  custom[2] = heroFinishId;
  return custom.map(byId);
}

export interface LizzardSquadSplashDirector {
  renderCompositeFrame: (
    ctx: CanvasRenderingContext2D,
    outW: number,
    outH: number,
    timeSec: number
  ) => void;
  resizeWebGL: (width: number, height: number, maxPixelRatio?: number) => void;
  setLogoImage: (img: HTMLImageElement) => void;
  setHeroFinish: (finishId: LizzardFinishId) => void;
  dispose: () => void;
}

export function createLizzardSquadSplashDirector(
  initialWidth = 540,
  initialHeight = 960,
  initialFinishId: LizzardFinishId = 'matte-black'
): LizzardSquadSplashDirector {
  const glCanvas = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({
    canvas: glCanvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  });

  const gl = renderer.getContext();
  const glRendererStr = String(gl.getParameter(gl.RENDERER) ?? '');
  const isSoftwareGl = /SwiftShader|llvmpipe|Software/i.test(glRendererStr);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
  renderer.setSize(initialWidth, initialHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = false;

  const scene = new THREE.Scene();
  scene.background = null;

  const envRT = buildSquadStudioEnv(renderer);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.98;

  const camera = new THREE.PerspectiveCamera(31, initialWidth / initialHeight, 0.1, 120);
  camera.position.set(0, 0, 18.5);
  camera.lookAt(0, 0, 0);

  const maxAniso = isSoftwareGl ? 2 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const textures: LizzardTextureBundle = createLizzardTextures(maxAniso);

  const makeActor = (spec: LizzardFinishSpec, name: string): FlaskActor => {
    const pivot = new THREE.Group();
    pivot.name = name;
    const rig = createLizzardBottle(textures, spec);
    rig.root.position.y = -3.02;
    rig.setHandleAngleDeg(4);
    rig.setSpoutOpenFactor(0);
    rig.setChugCapPopFactor(0);
    rig.setLidUnscrewFactor(0);
    rig.setCondensationFactor(0);
    pivot.add(rig.root);
    scene.add(pivot);
    return { pivot, rig };
  };

  const initialSquad = resolveSquadFinishes(initialFinishId);
  // 5 squad flasks: [0]=FarLeft, [1]=InnerLeft, [2]=CenterHero, [3]=InnerRight, [4]=FarRight
  const squad: FlaskActor[] = [
    makeActor(initialSquad[0], 'SquadFarLeft'),
    makeActor(initialSquad[1], 'SquadInnerLeft'),
    makeActor(initialSquad[2], 'SquadCenterHero'),
    makeActor(initialSquad[3], 'SquadInnerRight'),
    makeActor(initialSquad[4], 'SquadFarRight'),
  ];
  // Dedicated foreground wiper flask for Acts 2 & 6 wipe transitions
  const wiper: FlaskActor = makeActor(initialSquad[2], 'SquadForegroundWiper');

  // --- Studio Lighting Rig ---
  const hemiLight = new THREE.HemisphereLight('#f6f8fa', '#4d535a', 0.72);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#ffffff', 2.85);
  keyLight.position.set(7.0, 6.8, 7.2);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight('#eef4ff', 1.35);
  fillLight.position.set(-7.5, 4.2, 5.5);
  scene.add(fillLight);

  const rimLeft = new THREE.DirectionalLight('#ffffff', 2.35);
  rimLeft.position.set(-8.2, 3.8, -4.5);
  scene.add(rimLeft);

  const rimRight = new THREE.DirectionalLight('#ffffff', 2.35);
  rimRight.position.set(8.2, 3.8, -4.5);
  scene.add(rimRight);

  const topSpec = new THREE.DirectionalLight('#ffffff', 1.75);
  topSpec.position.set(0, 12.0, 3.0);
  scene.add(topSpec);

  const setLogoImage = (img: HTMLImageElement) => {
    for (const a of squad) a.rig.setEmbossedLogoFromImage(img, maxAniso);
    wiper.rig.setEmbossedLogoFromImage(img, maxAniso);
  };

  const setHeroFinish = (finishId: LizzardFinishId) => {
    const specs = resolveSquadFinishes(finishId);
    for (let i = 0; i < 5; i++) {
      squad[i].rig.applyFinish(specs[i]);
    }
    wiper.rig.applyFinish(specs[2]);
  };

  const resizeWebGL = (width: number, height: number, maxPixelRatio?: number) => {
    const dpr = maxPixelRatio ?? Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const resetAllActors = () => {
    for (const a of squad) {
      a.pivot.visible = false;
      a.pivot.position.set(0, 0, 0);
      a.pivot.rotation.set(0, 0, 0);
      a.pivot.scale.setScalar(1);
    }
    wiper.pivot.visible = false;
    wiper.pivot.position.set(0, 0, 0);
    wiper.pivot.rotation.set(0, 0, 0);
    wiper.pivot.scale.setScalar(1);
  };

  // Canonical symmetrical 5-flask V-formation layout (matches frames 1.35s & 7.25s!)
  const V_POS: Array<[number, number, number, number]> = [
    [-3.18, -0.05, -2.95, 0.84], // [0] Far Left (Olive Green)
    [-1.68, -0.03, -1.65, 0.90], // [1] Inner Left (Pastel Ombre)
    [0.0, 0.0, 0.42, 1.0],       // [2] Center Hero (Matte Black)
    [1.68, -0.03, -1.65, 0.90],  // [3] Inner Right (Ocean Blue)
    [3.18, -0.05, -2.95, 0.84],  // [4] Far Right (Hot Pink)
  ];

  /** Evaluates the entire 3D scene pose deterministically at any timestamp `t` in [0, 11.07). */
  const evaluateSceneAt = (t: number) => {
    resetAllActors();
    hemiLight.color.set('#f6f8fa');
    hemiLight.groundColor.set('#4d535a');
    hemiLight.intensity = 0.72;
    keyLight.color.set('#ffffff');
    keyLight.position.set(7.0, 6.8, 7.2);
    keyLight.intensity = 2.85;
    fillLight.intensity = 1.35;
    rimLeft.color.set('#ffffff');
    rimLeft.intensity = 2.35;
    rimRight.color.set('#ffffff');
    rimRight.intensity = 2.35;

    if (t < 1.54) {
      // =========================================================================
      // ACT 1 (0.00s – 1.54s): Tumbling Bounce Drop-In -> 5-Flask V-Formation Lock
      // =========================================================================
      const camPull = easeOutCubic(seg(t, 0.35, 1.35));
      camera.fov = 31;
      camera.updateProjectionMatrix();
      camera.position.set(lerp(-0.45, 0, camPull), lerp(-0.2, 0.05, camPull), lerp(15.2, 19.6, camPull));
      camera.lookAt(0, -0.05, 0);

      // [2] Center Hero (Matte Black): starts left-center spinning into center lock
      const cU = easeOutCubic(seg(t, 0.0, 0.92));
      squad[2].pivot.visible = true;
      squad[2].pivot.position.set(lerp(-1.55, V_POS[2][0], cU), V_POS[2][1], lerp(-0.5, V_POS[2][2], cU));
      squad[2].pivot.rotation.set(0, lerp(-Math.PI * 1.65, 0, cU), 0);
      squad[2].pivot.scale.setScalar(V_POS[2][3]);

      // [4] Far Right (Hot Pink): tumbles diagonally from upper-left across hero & bounces right!
      const r2Tumble = seg(t, 0.0, 0.50);
      const r2Slide = easeOutCubic(seg(t, 0.50, 1.24));
      squad[4].pivot.visible = true;
      if (t < 0.50) {
        const u = easeOutCubic(r2Tumble);
        const hop = Math.sin(u * Math.PI) * 1.45;
        squad[4].pivot.position.set(lerp(-2.2, 1.45, u), lerp(4.1, -0.05, u) + hop, lerp(1.6, -1.2, u));
        squad[4].pivot.rotation.set(lerp(0.3, 0, u), lerp(-1.2, 0, u), lerp(-1.15, 0.08, u));
        squad[4].pivot.scale.setScalar(lerp(1.02, 0.9, u));
      } else {
        squad[4].pivot.position.set(
          lerp(1.45, V_POS[4][0], r2Slide),
          V_POS[4][1],
          lerp(-1.2, V_POS[4][2], r2Slide)
        );
        squad[4].pivot.rotation.set(0, lerp(0, 0, r2Slide), lerp(0.08, 0, easeOutCubic(seg(t, 0.50, 0.72))));
        squad[4].pivot.scale.setScalar(lerp(0.9, V_POS[4][3], r2Slide));
      }

      // [3] Inner Right (Ocean Blue): tumbles in from right edge at 0.25s -> locks into Inner Right
      if (t >= 0.22) {
        const u = easeOutCubic(seg(t, 0.22, 1.18));
        const tilt = (1 - easeOutCubic(seg(t, 0.22, 0.75))) * -0.58;
        squad[3].pivot.visible = true;
        squad[3].pivot.position.set(
          lerp(5.2, V_POS[3][0], u),
          V_POS[3][1] + Math.sin(clamp01(seg(t, 0.22, 0.72)) * Math.PI) * 0.55,
          lerp(-0.8, V_POS[3][2], u)
        );
        squad[3].pivot.rotation.set(0, lerp(Math.PI * 1.1, 0, u), tilt);
        squad[3].pivot.scale.setScalar(V_POS[3][3]);
      }

      // [1] Inner Left (Pastel Ombre): slides in from left edge at 0.58s -> locks into Inner Left
      if (t >= 0.55) {
        const u = easeOutCubic(seg(t, 0.55, 1.24));
        const tilt = (1 - easeOutCubic(seg(t, 0.55, 0.92))) * 0.34;
        squad[1].pivot.visible = true;
        squad[1].pivot.position.set(lerp(-5.8, V_POS[1][0], u), V_POS[1][1], V_POS[1][2]);
        squad[1].pivot.rotation.set(0, lerp(-Math.PI * 0.9, 0, u), tilt);
        squad[1].pivot.scale.setScalar(V_POS[1][3]);
      }

      // [0] Far Left (Olive Green): pops & slides in behind left flank at 0.72s -> locks Far Left
      if (t >= 0.68) {
        const u = easeOutCubic(seg(t, 0.68, 1.30));
        squad[0].pivot.visible = true;
        squad[0].pivot.position.set(lerp(-5.6, V_POS[0][0], u), V_POS[0][1], V_POS[0][2]);
        squad[0].pivot.rotation.set(0, lerp(-Math.PI * 0.85, 0, u), (1 - u) * 0.22);
        squad[0].pivot.scale.setScalar(V_POS[0][3]);
      }
    } else if (t < 1.85) {
      // =========================================================================
      // ACT 2 (1.54s – 1.85s): Giant Foreground Lens Wipe (Left -> Right)
      // =========================================================================
      camera.fov = 31;
      camera.updateProjectionMatrix();
      camera.position.set(0, 0.05, 19.6);
      camera.lookAt(0, -0.05, 0);

      const u = easeInOutCubic(seg(t, 1.54, 1.85));
      // Before wiper crosses center (t < 1.70s), show locked 5-flask V-lineup; after 1.70s, stage switches to floating hero!
      if (t < 1.70) {
        for (let i = 0; i < 5; i++) {
          squad[i].pivot.visible = true;
          squad[i].pivot.position.set(V_POS[i][0], V_POS[i][1], V_POS[i][2]);
          squad[i].pivot.scale.setScalar(V_POS[i][3]);
        }
      } else {
        // Revealed right behind the giant wiper: floating diagonal Matte Black hero!
        const revU = easeOutCubic(seg(t, 1.70, 1.85));
        squad[2].pivot.visible = true;
        squad[2].pivot.position.set(0, lerp(-0.2, 0.1, revU), 0);
        squad[2].pivot.rotation.set(0.06, -0.18, 0.78);
        squad[2].pivot.scale.setScalar(0.84);
      }

      // Giant close-to-camera wiper flask sweeping left -> right right in front of the lens!
      wiper.pivot.visible = true;
      wiper.pivot.position.set(lerp(-5.2, 5.4, u), 0.15, 10.6);
      wiper.pivot.rotation.set(0, lerp(-0.5, 0.5, u), -0.06);
      wiper.pivot.scale.setScalar(2.15);
    } else if (t < 3.63) {
      // =========================================================================
      // ACT 3 (1.85s – 3.63s): Weightless Floating Trio & Rapid Drop-Out Breath
      // =========================================================================
      camera.fov = 30;
      camera.updateProjectionMatrix();
      camera.position.set(0, 0, 18.8);
      camera.lookAt(0, 0, 0);

      // Rapid beat drop-out downward at 3.40s -> 3.55s, leaving clean breath frame 3.55s–3.63s!
      const dropU = easeInCubic(seg(t, 3.40, 3.56));
      const dropY = -12.5 * dropU;

      if (t < 3.57) {
        // [2] Center Hero floating diagonally (+45° -> +54° slow weightless drift!)
        const floatU = seg(t, 1.85, 3.40);
        const gentleSway = Math.sin(floatU * Math.PI * 1.4) * 0.14;
        squad[2].pivot.visible = true;
        squad[2].pivot.position.set(lerp(-0.1, 0.18, floatU), 0.25 + gentleSway + dropY, 0.6);
        squad[2].pivot.rotation.set(0.08, lerp(-0.22, 0.16, floatU), lerp(0.78, 0.96, easeOutCubic(floatU)));
        squad[2].pivot.scale.setScalar(0.86);

        // [1] Pastel Ombre glides smoothly in from left flanking the floating hero (2.25s–3.40s)
        if (t >= 2.22) {
          const lU = easeOutQuart(seg(t, 2.22, 2.75));
          const drift = seg(t, 2.75, 3.40);
          squad[1].pivot.visible = true;
          squad[1].pivot.position.set(
            lerp(-4.8, -1.78, lU) - drift * 0.18,
            lerp(-1.4, -0.35, lU) - drift * 0.12 + dropY,
            -1.45
          );
          squad[1].pivot.rotation.set(0.06, lerp(-0.6, 0.12, lU), lerp(-0.18, -0.44, lU) - drift * 0.08);
          squad[1].pivot.scale.setScalar(0.76);
        }

        // [3] Ocean Blue glides smoothly in from right flanking the floating hero (2.15s–3.40s)
        if (t >= 2.12) {
          const rU = easeOutQuart(seg(t, 2.12, 2.68));
          const drift = seg(t, 2.68, 3.40);
          squad[3].pivot.visible = true;
          squad[3].pivot.position.set(
            lerp(4.9, 1.85, rU) + drift * 0.14,
            lerp(1.4, 0.65, rU) + drift * 0.12 + dropY,
            -1.35
          );
          squad[3].pivot.rotation.set(-0.05, lerp(0.7, -0.1, rU), lerp(0.1, -0.18, rU) - drift * 0.06);
          squad[3].pivot.scale.setScalar(0.78);
        }
      }
    } else if (t < 4.92) {
      // =========================================================================
      // ACT 4 (3.63s – 4.92s): High-Speed Drop-Stack & Lateral Whip-Spin Carousel
      // =========================================================================
      camera.fov = 28;
      camera.updateProjectionMatrix();
      camera.position.set(0, 0, 12.6);
      camera.lookAt(0, 0, 0);

      // 3.63–4.20s: Matte Black slams down from top of frame, sits in back as Blue & Pastel whip in front
      if (t < 4.38) {
        const dropIn = easeOutBack(seg(t, 3.63, 3.84), 0.75);
        const recede = easeOutCubic(seg(t, 3.92, 4.25));
        squad[2].pivot.visible = true;
        squad[2].pivot.position.set(lerp(0, 0.45, recede), lerp(7.8, 0.0, dropIn), lerp(0, -1.6, recede));
        squad[2].pivot.rotation.set(0, lerp(0.3, 0, dropIn), 0);
        squad[2].pivot.scale.setScalar(lerp(1.0, 0.88, recede));
      }

      // 3.88–4.45s: Ocean Blue drops from upper-right right in front of Matte Black!
      if (t >= 3.88 && t < 4.46) {
        const u = easeOutBack(seg(t, 3.88, 4.08), 0.6);
        const shiftR = easeOutCubic(seg(t, 4.10, 4.35));
        squad[3].pivot.visible = true;
        squad[3].pivot.position.set(
          lerp(1.65, 0.05, u) + shiftR * 0.75,
          lerp(6.8, -0.05, u),
          lerp(0.65, -0.45, shiftR)
        );
        squad[3].pivot.rotation.set(0, lerp(-Math.PI * 0.65, 0, u), (1 - u) * -0.22);
        squad[3].pivot.scale.setScalar(lerp(0.98, 0.9, shiftR));
      }

      // 4.06–4.52s: Pastel Ombre whips in from left spinning fast around Y in front!
      if (t >= 4.06 && t < 4.54) {
        const u = easeOutCubic(seg(t, 4.06, 4.28));
        const exitL = easeInCubic(seg(t, 4.36, 4.54));
        squad[1].pivot.visible = true;
        squad[1].pivot.position.set(lerp(-4.2, -0.35, u) - exitL * 2.8, -0.08, 0.95);
        squad[1].pivot.rotation.set(0, lerp(-Math.PI * 3.0, 0, u), 0);
        squad[1].pivot.scale.setScalar(0.98);
      }

      // 4.28–4.85s: Hot Pink drops upper-left behind Olive Green!
      if (t >= 4.28 && t < 4.86) {
        const u = easeOutCubic(seg(t, 4.28, 4.46));
        squad[4].pivot.visible = true;
        squad[4].pivot.position.set(lerp(-1.45, -0.22, u), lerp(5.8, -0.05, u), 0.35);
        squad[4].pivot.rotation.set(0, lerp(Math.PI * 1.4, 0, u), (1 - u) * 0.25);
        squad[4].pivot.scale.setScalar(0.95);
      }

      // 4.32–4.88s: Olive Green whips in from right edge spinning into bold foreground lock!
      if (t >= 4.32 && t < 4.88) {
        const u = easeOutCubic(seg(t, 4.32, 4.56));
        squad[0].pivot.visible = true;
        squad[0].pivot.position.set(lerp(4.4, 0.0, u), -0.05, 1.25);
        squad[0].pivot.rotation.set(0, lerp(Math.PI * 2.6, 0, u), 0);
        squad[0].pivot.scale.setScalar(1.0);
      }

      // 4.72–4.92s: Matte Black SLAMS straight down from top right over Olive Green!
      if (t >= 4.72) {
        const slamU = easeOutCubic(seg(t, 4.72, 4.91));
        squad[2].pivot.visible = true;
        squad[2].pivot.position.set(0, lerp(7.6, 0.0, slamU), 1.85);
        squad[2].pivot.rotation.set(0, 0, 0);
        squad[2].pivot.scale.setScalar(1.02);
      }
    } else if (t < 6.18) {
      // =========================================================================
      // ACT 5 (4.92s – 6.18s): Beat-Synced Tilted Colorway Strobe-Cuts!
      // Exact hard cuts: 4.92 (Black) -> 5.167 (Hot Pink) -> 5.367 (Blue) -> 5.567 (Pastel) -> 5.767 (Olive)
      // =========================================================================
      camera.fov = 27.5;
      camera.updateProjectionMatrix();
      camera.position.set(0, 0, 11.4);
      camera.lookAt(0, 0, 0);

      if (t < 5.167) {
        // Matte Black tilts smoothly right (0° -> +22° left-top lean)
        const u = easeInOutCubic(seg(t, 4.92, 5.167));
        squad[2].pivot.visible = true;
        squad[2].pivot.position.set(0, 0, 0.5);
        squad[2].pivot.rotation.set(0.02, lerp(0, -0.15, u), lerp(0, 0.36, u));
        squad[2].pivot.scale.setScalar(lerp(1.02, 1.06, u));
      } else if (t < 5.367) {
        // HARD CUT -> Hot Pink tilted +25°
        const u = seg(t, 5.167, 5.367);
        squad[4].pivot.visible = true;
        squad[4].pivot.position.set(lerp(0.08, -0.06, u), 0.05, 0.6);
        squad[4].pivot.rotation.set(0.03, lerp(-0.18, 0.12, u), lerp(0.42, 0.48, u));
        squad[4].pivot.scale.setScalar(1.08);
      } else if (t < 5.567) {
        // HARD CUT -> Ocean Blue tilted +31°
        const u = seg(t, 5.367, 5.567);
        squad[3].pivot.visible = true;
        squad[3].pivot.position.set(lerp(0.1, -0.08, u), 0.06, 0.68);
        squad[3].pivot.rotation.set(0.04, lerp(-0.12, 0.18, u), lerp(0.52, 0.58, u));
        squad[3].pivot.scale.setScalar(1.1);
      } else if (t < 5.767) {
        // HARD CUT -> Pastel Ombre tilted +35°
        const u = seg(t, 5.567, 5.767);
        squad[1].pivot.visible = true;
        squad[1].pivot.position.set(lerp(0.12, -0.06, u), 0.08, 0.72);
        squad[1].pivot.rotation.set(0.04, lerp(-0.15, 0.15, u), lerp(0.58, 0.62, u));
        squad[1].pivot.scale.setScalar(1.11);
      } else {
        // HARD CUT -> Olive Green tilted +30° -> straightens upright -> whips sharply out to the LEFT!
        const straightU = easeInOutCubic(seg(t, 5.767, 6.04));
        const whipOut = easeInCubic(seg(t, 6.02, 6.18));
        squad[0].pivot.visible = true;
        squad[0].pivot.position.set(lerp(0.05, 0.0, straightU) - whipOut * 6.8, 0.02, 0.65);
        squad[0].pivot.rotation.set(0.02, lerp(-0.12, 0.25, straightU), lerp(0.50, 0.0, straightU) + whipOut * 0.22);
        squad[0].pivot.scale.setScalar(lerp(1.08, 1.0, straightU));
      }
    } else if (t < 7.567) {
      // =========================================================================
      // ACT 6 (6.18s – 7.567s): Foreground Wipe-Reveal of All 5 Standing Flasks!
      // =========================================================================
      camera.fov = 31;
      camera.updateProjectionMatrix();
      camera.position.set(0, 0.05, 19.6);
      camera.lookAt(0, -0.05, 0);

      // Foreground wiper flask races smoothly LEFT -> RIGHT across the full lineup (6.20s -> 6.96s)
      const wipeU = seg(t, 6.20, 6.96);
      const wiperX = lerp(-5.8, 6.4, easeInOutCubic(wipeU));
      if (t >= 6.19 && t < 6.98) {
        wiper.pivot.visible = true;
        wiper.pivot.position.set(wiperX, 0.05, 3.6);
        wiper.pivot.rotation.set(0, lerp(-0.4, 0.4, wipeU), -0.09);
        wiper.pivot.scale.setScalar(0.95);
      }

      // Each of the 5 flasks magically unveils the exact millisecond the wiper passes its X slot!
      for (let i = 0; i < 5; i++) {
        const slotX = V_POS[i][0];
        if (wiperX > slotX + 0.15 || t >= 6.96) {
          // Crisp micro pop-settle right after unveil
          const revealMargin = clamp01((wiperX - (slotX + 0.15)) / 1.4);
          const popSettle = easeOutBack(t >= 6.96 ? 1 : revealMargin, 0.45);
          squad[i].pivot.visible = true;
          squad[i].pivot.position.set(V_POS[i][0], V_POS[i][1] - (1 - popSettle) * 0.18, V_POS[i][2]);
          squad[i].pivot.rotation.set(0, 0, 0);
          squad[i].pivot.scale.setScalar(V_POS[i][3] * lerp(0.94, 1.0, popSettle));
        }
      }
    } else if (t < 9.267) {
      // =========================================================================
      // ACT 7 (7.567s – 9.267s): Electric Lime Backdrop Flip & Monumental Diagonal Hero Rise!
      // =========================================================================
      const u = easeOutCubic(seg(t, 7.567, 9.02));
      camera.fov = 26.5;
      camera.updateProjectionMatrix();
      camera.position.set(0, 0.1, 10.6);
      camera.lookAt(0, 0, 0);

      // Dramatic rim lighting with crisp lime bounce under-glow!
      hemiLight.color.set('#e8ffd0');
      hemiLight.groundColor.set('#3e7d10');
      hemiLight.intensity = 0.82;
      keyLight.position.set(5.8, 6.2, 6.2);
      keyLight.intensity = 3.05;
      rimLeft.color.set('#d8ff9e');
      rimLeft.intensity = 3.4;
      rimRight.color.set('#ffffff');
      rimRight.intensity = 3.2;

      squad[2].pivot.visible = true;
      // Rises diagonally from bottom-right corner into monumental hero close-up & holds crisp on the beat (9.02–9.27s)
      squad[2].pivot.position.set(lerp(2.65, 0.05, u), lerp(-4.55, -0.55, u), 0);
      squad[2].pivot.rotation.set(lerp(0.14, 0.04, u), lerp(0.28, -0.06, u), lerp(0.38, 0.28, u));
      squad[2].pivot.scale.setScalar(1.18);
    } else {
      // =========================================================================
      // ACT 8 (9.267s – 11.07s): Full Hero Zoom-Out & Radiant Electric-Lime Lock!
      // =========================================================================
      const zoomU = easeInOutCubic(seg(t, 9.267, 10.06));
      const postBounce = easeOutCubic(seg(t, 10.02, 10.38));
      const slowDrift = seg(t, 10.05, SQUAD_SPLASH_DURATION);

      camera.fov = 29;
      camera.updateProjectionMatrix();
      // Zooms smoothly back from bold full-frame (13.4) to crisp hero lock (18.8) with subtle beat punch!
      const impactKick = Math.sin(clamp01(seg(t, 10.02, 10.28)) * Math.PI) * -0.5;
      camera.position.set(0, 0, lerp(13.4, 18.8, zoomU) + impactKick + slowDrift * 0.4);
      camera.lookAt(0, 0, 0);

      // Clean bright lime-lit studio rim illumination on the hero flask
      hemiLight.color.set('#f4ffd6');
      hemiLight.groundColor.set('#4c8f12');
      hemiLight.intensity = 0.88;
      keyLight.color.set('#ffffff');
      keyLight.position.set(6.4, 7.2, 7.5);
      keyLight.intensity = 3.2;
      rimLeft.color.set('#ecffa8');
      rimLeft.intensity = 3.5;
      rimRight.color.set('#ffffff');
      rimRight.intensity = 3.4;

      squad[2].pivot.visible = true;
      squad[2].pivot.position.set(0, lerp(-0.08, 0.0, zoomU) + Math.sin(slowDrift * Math.PI) * 0.08, 0);
      squad[2].pivot.rotation.set(
        lerp(0.05, 0.02, zoomU),
        lerp(-0.08, 0.06, postBounce) + slowDrift * 0.14,
        lerp(0.17, 0.06, zoomU) - slowDrift * 0.04
      );
      squad[2].pivot.scale.setScalar(1.0);
    }
  };

  /** Returns true during brief high-velocity motion windows where real shutter motion blur shines. */
  const getShutterBlurWindow = (t: number): boolean => {
    if (isSoftwareGl) return false;
    return (
      (t >= 0.0 && t < 0.34) ||
      (t >= 1.54 && t < 1.85) ||
      (t >= 3.40 && t < 3.56) ||
      (t >= 3.63 && t < 3.84) ||
      (t >= 3.90 && t < 4.56) ||
      (t >= 4.72 && t < 4.88) ||
      (t >= 6.02 && t < 6.18) ||
      (t >= 6.20 && t < 6.94)
    );
  };

  const renderCompositeFrame = (
    ctx: CanvasRenderingContext2D,
    outW: number,
    outH: number,
    timeSec: number
  ) => {
    const t = ((timeSec % SQUAD_SPLASH_DURATION) + SQUAD_SPLASH_DURATION) % SQUAD_SPLASH_DURATION;

    // 1. Clean Seamless Backdrop (Zero Floor, Zero Text!)
    if (t < 7.567) {
      // Crisp bright editorial light-grey studio sweep (matches Acts 1–6 cyclorama seamlessly!)
      const bgGrad = ctx.createRadialGradient(
        outW * 0.5,
        outH * 0.44,
        outW * 0.08,
        outW * 0.5,
        outH * 0.5,
        outH * 0.72
      );
      bgGrad.addColorStop(0.0, '#f3f4f4');
      bgGrad.addColorStop(0.62, '#e8e9e9');
      bgGrad.addColorStop(1.0, '#dcdddd');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, outW, outH);
    } else if (t < 9.267) {
      // Act 7: Iconic vibrant Electric Lime-Green studio backdrop!
      const limeGrad = ctx.createRadialGradient(
        outW * 0.48,
        outH * 0.46,
        outW * 0.05,
        outW * 0.5,
        outH * 0.5,
        outH * 0.74
      );
      limeGrad.addColorStop(0.0, '#85de2b');
      limeGrad.addColorStop(0.65, '#6ec71d');
      limeGrad.addColorStop(1.0, '#59b013');
      ctx.fillStyle = limeGrad;
      ctx.fillRect(0, 0, outW, outH);
    } else {
      // Act 8: Radiant glowing spotlight Electric Lime-Green halo intensifying on the 10.05s splash drop!
      const splashGlow = easeOutCubic(seg(t, 9.98, 10.45));
      const haloGrad = ctx.createRadialGradient(
        outW * 0.5,
        outH * 0.49,
        outW * 0.03,
        outW * 0.5,
        outH * 0.5,
        outH * 0.68
      );
      haloGrad.addColorStop(0.0, splashGlow > 0.1 ? '#d7ff82' : '#aef04c');
      haloGrad.addColorStop(0.42, '#8de02e');
      haloGrad.addColorStop(1.0, '#5cb514');
      ctx.fillStyle = haloGrad;
      ctx.fillRect(0, 0, outW, outH);
    }

    // Ensure WebGL buffer matches output cleanly
    const targetGlW = Math.min(outW, isSoftwareGl ? 540 : 1080);
    const targetGlH = Math.round(targetGlW * (outH / outW));
    if (glCanvas.width !== targetGlW || glCanvas.height !== targetGlH) {
      renderer.setPixelRatio(1);
      renderer.setSize(targetGlW, targetGlH, false);
      camera.aspect = targetGlW / targetGlH;
      camera.updateProjectionMatrix();
    }

    renderer.setClearColor(0x000000, 0);

    // 2. Render WebGL with deterministic 3-subframe cinema shutter motion blur on rapid whips/drops!
    if (getShutterBlurWindow(t)) {
      const subOffsets = [-0.018, -0.009, 0.0];
      const subAlphas = [0.24, 0.36, 1.0];
      ctx.save();
      for (let s = 0; s < subOffsets.length; s++) {
        const sampleT = Math.max(0, t + subOffsets[s]);
        evaluateSceneAt(sampleT);
        renderer.clear();
        renderer.render(scene, camera);
        ctx.globalAlpha = subAlphas[s];
        ctx.drawImage(glCanvas, 0, 0, outW, outH);
      }
      ctx.restore();
    } else {
      evaluateSceneAt(t);
      renderer.clear();
      renderer.render(scene, camera);
      ctx.drawImage(glCanvas, 0, 0, outW, outH);
    }
  };

  return {
    renderCompositeFrame,
    resizeWebGL,
    setLogoImage,
    setHeroFinish,
    dispose: () => {
      for (const a of squad) a.rig.dispose();
      wiper.rig.dispose();
      textures.dispose();
      envRT.dispose();
      renderer.dispose();
    },
  };
}
