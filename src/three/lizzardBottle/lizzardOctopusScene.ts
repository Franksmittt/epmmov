import * as THREE from 'three';
import {
  createLizzardBottle,
  LIZZARD_FINISHES,
  LizzardBottleRig,
  LizzardFinishId,
} from './lizzardBottleGeometry';
import { createLizzardTextures, LizzardTextureBundle } from './lizzardTextures';
import { createLizzardOctopusRig, LizzardOctopusRig } from './lizzardOctopusRig';
import { OCTOPUS_FILM_DURATION } from '../../audio/lizzardOctopusAudio';
import { CommercialActMeta } from './lizzardCommercialScene';

export const LIZZARD_OCTOPUS_ACTS: CommercialActMeta[] = [
  {
    id: 1,
    title: 'High-Key Studio Latch',
    subtitle: 'Pale icy backdrop · tentacles sweep & latch onto wet Matte Black flask',
    startSec: 0.0,
    endSec: 5.5,
    cameraNote: 'Macro front hero framing · diagonal wrap & upper sucker crown',
  },
  {
    id: 2,
    title: 'Muscular Squeeze & Liquid Drips',
    subtitle: 'Coils tighten with organic tilt · glossy water strands stream downward',
    startSec: 5.5,
    endSec: 14.5,
    cameraNote: 'Subtle squeeze tilt · heavy glistening drip threads & falling teardrops',
  },
  {
    id: 3,
    title: 'Overhead Lid Crane & Abyssal Eclipse',
    subtitle: 'Backdrop plunges to obsidian black · steep top-down view over wet chug lid',
    startSec: 14.5,
    endSec: 23.0,
    cameraNote: '46° overhead crane tilt · cold rim light across fluted cap & giant suckers',
  },
  {
    id: 4,
    title: 'White Studio Return & Twin-Coil Hold',
    subtitle: 'Pure white bloom · tight double-spiral embrace & cascading droplets',
    startSec: 23.0,
    endSec: OCTOPUS_FILM_DURATION,
    cameraNote: 'Smooth crane descent back to tight hero lock with streaming water drips',
  },
];

export function getOctopusActForTime(t: number): CommercialActMeta {
  const clamped = Math.max(0, Math.min(OCTOPUS_FILM_DURATION - 0.001, t));
  for (let i = LIZZARD_OCTOPUS_ACTS.length - 1; i >= 0; i--) {
    if (clamped >= LIZZARD_OCTOPUS_ACTS[i].startSec) {
      return LIZZARD_OCTOPUS_ACTS[i];
    }
  }
  return LIZZARD_OCTOPUS_ACTS[0];
}

// --- Easing Utilities ---
function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
function smoothstep(e0: number, e1: number, x: number): number {
  const u = clamp01((x - e0) / Math.max(0.0001, e1 - e0));
  return u * u * (3 - 2 * u);
}

/**
 * Bright editorial commercial studio PMREM (with crisp black negative-fill flags so the Matte Black flask
 * keeps deep velvet shadows while wet octopus skin, suckers, and water strands sparkle with white speculars!).
 */
function buildBrightStudioEnv(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#c8ced3');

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

  // Sculptural tall front-left softbox (creates the iconic white vertical reflection down the flask & wet tentacles)
  addPanel(3.6, 16.0, [-5.6, 3.6, 6.2], [0, 3.0, 0], '#ffffff', 3.4);
  // Crisp right rim kicker separating right flank & trailing tentacles
  addPanel(2.6, 16.0, [7.2, 3.4, 2.2], [0, 3.0, 0], '#f2f7fb', 2.8);
  // Overhead macro skylight catching top of lid, handle, and upper crown suckers
  addPanel(9.5, 7.5, [0, 11.2, 1.8], [0, 3.0, 0], '#ffffff', 2.5);
  // Black negative-fill studio flags (critical for Matte Black depth & glossy droplet contrast on bright white!)
  addPanel(4.2, 17.0, [4.6, 3.0, 6.8], [0, 3.0, 0], '#030406', 1.0);
  addPanel(4.6, 17.0, [-7.2, 3.0, -3.2], [0, 3.0, 0], '#040608', 1.0);

  const rt = pmrem.fromScene(envScene, 0.032);
  pmrem.dispose();
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
  return rt;
}

/**
 * Dramatic cold obsidian abyssal studio PMREM for the Phase 3 overhead lid eclipse (14.5s – 23.0s).
 */
function buildAbyssalEclipseEnv(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#020406');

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

  // Razor-crisp overhead cold key carving out the wet chug cap, hinges, and water beads!
  addPanel(4.5, 4.5, [-2.4, 11.5, 4.5], [0, 5.2, 0], '#ebf5ff', 4.6);
  // Dual cold marine back-rim strips illuminating the giant dark octopus tentacles behind the lid
  addPanel(2.4, 16.0, [-7.8, 4.5, -4.2], [0, 4.2, 0], '#b8d8e6', 4.2);
  addPanel(2.4, 16.0, [7.8, 4.5, -4.2], [0, 4.2, 0], '#c2e0ec', 3.8);
  // Subtle cool front fill so Matte Black lid texture & embossed LIZZARD collar remain readable
  addPanel(3.5, 10.0, [4.2, 5.5, 7.5], [0, 4.2, 0], '#9eb6c4', 1.55);

  const rt = pmrem.fromScene(envScene, 0.032);
  pmrem.dispose();
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
  return rt;
}

export interface LizzardOctopusDirector {
  renderCompositeFrame: (
    ctx2d: CanvasRenderingContext2D,
    outW: number,
    outH: number,
    tSec: number
  ) => void;
  resizeWebGL: (w: number, h: number, dpr?: number) => void;
  setLogoImage: (img: HTMLImageElement) => void;
  setHeroFinish: (finishId: LizzardFinishId) => void;
  dispose: () => void;
}

export function createLizzardOctopusDirector(
  initialW = 540,
  initialH = 960,
  initialFinishId: LizzardFinishId = 'matte-black'
): LizzardOctopusDirector {
  const isSoftwareGl = (() => {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return false;
    }
  })();

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(initialW, initialH, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy());
  const scene = new THREE.Scene();

  const brightEnvRT = buildBrightStudioEnv(renderer);
  const abyssalEnvRT = buildAbyssalEclipseEnv(renderer);
  scene.environment = brightEnvRT.texture;

  const camera = new THREE.PerspectiveCamera(29, initialW / initialH, 0.1, 100);
  camera.position.set(0, 3.05, 13.8);

  // --- Physical 3-Point Studio + Abyssal Lighting Rig ---
  const keyLight = new THREE.DirectionalLight('#f8fbff', 2.4);
  keyLight.position.set(-4.8, 7.6, 8.2);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1.0;
  keyLight.shadow.camera.far = 26.0;
  keyLight.shadow.camera.left = -4.5;
  keyLight.shadow.camera.right = 4.5;
  keyLight.shadow.camera.top = 8.5;
  keyLight.shadow.camera.bottom = -3.0;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.025;
  scene.add(keyLight);

  const rimLeftLight = new THREE.DirectionalLight('#d8ecf7', 2.2);
  rimLeftLight.position.set(-7.5, 4.5, -5.2);
  scene.add(rimLeftLight);

  const rimRightLight = new THREE.DirectionalLight('#e3f2fa', 2.1);
  rimRightLight.position.set(7.4, 4.8, -4.4);
  scene.add(rimRightLight);

  const topLidLight = new THREE.DirectionalLight('#ffffff', 1.65);
  topLidLight.position.set(0.8, 12.0, 3.8);
  scene.add(topLidLight);

  const hemiLight = new THREE.HemisphereLight('#eef4f8', '#5e6b6d', 0.95);
  scene.add(hemiLight);

  // --- Shared Assembly Group (Flask + Wrapped Octopus Move Together Under Organic Squeeze Tilt!) ---
  const assemblyPivot = new THREE.Group();
  assemblyPivot.name = 'FlaskOctopusAssemblyPivot';
  assemblyPivot.position.set(0, 2.95, 0);
  scene.add(assemblyPivot);

  const assemblyInner = new THREE.Group();
  assemblyInner.position.set(0, -2.95, 0);
  assemblyPivot.add(assemblyInner);

  const textures: LizzardTextureBundle = createLizzardTextures(maxAniso);
  const initialSpec =
    LIZZARD_FINISHES.find((f) => f.id === initialFinishId) ?? LIZZARD_FINISHES[0];

  // Exact Matte Black (or selected) Lizzard Insulated Flask — watertight lid, flush seam, blank base!
  const bottleRig: LizzardBottleRig = createLizzardBottle(textures, initialSpec);
  bottleRig.setHandleAngleDeg(4);
  bottleRig.setSpoutOpenFactor(0);
  bottleRig.setChugCapPopFactor(0);
  bottleRig.setLidUnscrewFactor(0);
  bottleRig.setCondensationFactor(1.0); // Full glistening 3D water beads throughout!
  assemblyInner.add(bottleRig.root);

  // Procedural 8-Tentacle Octopus + ~480 Concave 3D Suction Cups + 28 Liquid Drip Strands
  const octopusRig: LizzardOctopusRig = createLizzardOctopusRig(maxAniso);
  assemblyInner.add(octopusRig.root);

  // Pre-allocated camera lookAt scratch vector (zero GC)
  const _lookAt = new THREE.Vector3();

  let currentW = initialW;
  let currentH = initialH;

  const resizeWebGL = (w: number, h: number, dpr = 1) => {
    if (w === currentW && h === currentH && renderer.getPixelRatio() === dpr) return;
    currentW = w;
    currentH = h;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };

  const setLogoImage = (img: HTMLImageElement) => {
    bottleRig.setEmbossedLogoFromImage(img, maxAniso);
  };

  const setHeroFinish = (finishId: LizzardFinishId) => {
    const spec = LIZZARD_FINISHES.find((f) => f.id === finishId);
    if (spec) {
      bottleRig.applyFinish(spec);
    }
  };

  /**
   * Computes exact background brightness curve matching the measured luma profile of the reference video:
   * - 0.00–14.50s: High-key pale studio white/silver (0.76 -> 0.88)
   * - 14.50–16.50s: Plunges dramatically to obsidian abyssal black (0.00)
   * - 16.50–23.20s: Deep abyssal black hold (0.00)
   * - 23.20–26.20s: Blooms smoothly back into crisp pure studio white (0.96)
   */
  function computeStudioBrightness(t: number): number {
    if (t < 14.4) {
      const ramp = smoothstep(0.0, 9.5, t);
      return lerp(0.74, 0.88, ramp);
    }
    if (t < 16.5) {
      return lerp(0.88, 0.0, smoothstep(14.4, 16.45, t));
    }
    if (t < 23.2) {
      return 0.0;
    }
    if (t < 26.2) {
      return lerp(0.0, 0.96, smoothstep(23.2, 26.1, t));
    }
    return 0.96;
  }

  /** Updates the full 3D scene deterministically at exact time `tSec` (0..30.25s) */
  const updateSceneAtTime = (tSec: number) => {
    const t = ((tSec % OCTOPUS_FILM_DURATION) + OCTOPUS_FILM_DURATION) % OCTOPUS_FILM_DURATION;
    const brightness = computeStudioBrightness(t);

    // Swap studio PMREM environment cleanly at eclipse midpoint (no extra shader stalls)
    const isAbyssal = brightness < 0.28;
    const targetEnv = isAbyssal ? abyssalEnvRT.texture : brightEnvRT.texture;
    if (scene.environment !== targetEnv) {
      scene.environment = targetEnv;
    }

    // Dynamic lighting adaptation between high-key studio & obsidian abyssal eclipse
    renderer.toneMappingExposure = lerp(1.18, 1.06, brightness);
    keyLight.intensity = lerp(2.65, 2.35, brightness);
    keyLight.position.set(
      lerp(-3.2, -4.8, brightness),
      lerp(10.5, 7.6, brightness),
      lerp(5.8, 8.2, brightness)
    );
    rimLeftLight.intensity = lerp(3.4, 1.9, brightness);
    rimRightLight.intensity = lerp(3.2, 1.85, brightness);
    topLidLight.intensity = lerp(2.85, 1.45, brightness);
    hemiLight.intensity = lerp(0.24, 1.05, brightness);
    hemiLight.color.set(isAbyssal ? '#88b4c8' : '#f2f6fa');
    hemiLight.groundColor.set(isAbyssal ? '#05090b' : '#6b7578');

    // --- Organic Tentacle Grip Squeeze & Drip Curves ---
    // Squeeze builds steadily across Acts 1-2, eases slightly during overhead hold, then locks hard in Act 4!
    const squeezePhase12 = smoothstep(0.5, 12.5, t) * 0.72;
    const squeezePhase4 = smoothstep(23.5, 28.5, t) * 0.28;
    const squeeze = clamp01(0.18 + squeezePhase12 + squeezePhase4);

    // Liquid drips start light at 0..4s, pour heavily through 5.5..14.8s, soften during eclipse, then pour heavily 24.5..30.25s!
    const dripRise1 = smoothstep(3.8, 7.8, t);
    const dripDipEclipse = 1.0 - smoothstep(14.8, 16.8, t) * 0.55;
    const dripSurge2 = smoothstep(23.6, 26.8, t) * 0.55;
    const dripIntensity = clamp01(dripRise1 * dripDipEclipse + dripSurge2);

    // Condensation beads stay lush and crisp across the whole bottle (intensifying slightly as tentacles chill it)
    bottleRig.setCondensationFactor(lerp(0.84, 1.0, smoothstep(0.0, 5.0, t)));

    // --- Organic Flask + Tentacle Assembly Tilt & Subtle Breathing ---
    // Matches the subtle organic roll visible in frames 00:07..00:13 as the tentacles squeeze!
    let tiltZ = 0;
    let tiltX = 0;
    let yawY = 0;
    if (t < 5.5) {
      const u = t / 5.5;
      tiltZ = Math.sin(u * Math.PI) * 0.025;
      yawY = lerp(-0.08, 0.04, smoothstep(0, 5.5, t));
    } else if (t < 14.5) {
      const u = (t - 5.5) / 9.0;
      // Gentle lean right -> lean left (-7.5 deg) -> settle upright before crane-up
      tiltZ = Math.sin(u * Math.PI * 1.35) * -0.115 * Math.sin(u * Math.PI);
      tiltX = Math.sin(u * Math.PI) * 0.04;
      yawY = lerp(0.04, -0.06, u);
    } else if (t < 23.0) {
      const u = (t - 14.5) / 8.5;
      // Steady commanding hold under overhead crane inspection with subtle slow rotation
      tiltZ = Math.sin(u * Math.PI * 2) * 0.022;
      yawY = lerp(-0.06, 0.14, smoothstep(0, 1, u));
    } else {
      const u = (t - 23.0) / (OCTOPUS_FILM_DURATION - 23.0);
      // Returns straight and monumental for the bright twin-coil final embrace
      tiltZ = lerp(0.02, 0.0, smoothstep(0, 0.4, u));
      yawY = lerp(0.14, -0.04, smoothstep(0, 1, u));
    }

    assemblyPivot.rotation.set(tiltX, yawY, tiltZ);
    assemblyPivot.position.y = 2.95 + Math.sin(t * 0.9) * 0.04;

    // Update live 8 tentacles, ~480 concave suction cups & 28 liquid drip filaments
    octopusRig.update(t, squeeze, dripIntensity, brightness);

    // --- Camera Choreography (Exact Match to Reference Crane-Over & Return!) ---
    // 0.00–14.50s: Straight-on macro hero level, gentle breathing push
    // 14.50–19.80s: Smooth dramatic vertical crane-up & steep ~46° downward pitch right onto the wet chug lid!
    // 19.80–23.00s: Slow hypnotic hold right over the glistening lid & looming sucker crown
    // 23.00–27.20s: Smooth crane descent back to tight, commanding front-level hero framing!
    const craneUp = smoothstep(13.6, 19.2, t);
    const craneDown = smoothstep(22.4, 26.8, t);
    const overheadFactor = craneUp * (1.0 - craneDown);

    const earlyPush = smoothstep(0.0, 13.5, t);
    const finalHeroPush = smoothstep(25.5, 30.25, t);

    // Front-level hero camera -> High overhead lid camera
    const baseCamZ = lerp(13.9, 12.9, earlyPush) - finalHeroPush * 0.55;
    const baseCamY = lerp(3.02, 3.12, earlyPush) - finalHeroPush * 0.08;
    const baseLookY = lerp(2.96, 3.04, earlyPush);

    const camX =
      Math.sin(t * 0.35) * 0.16 * (1 - overheadFactor * 0.5) +
      Math.sin((t - 15.0) * 0.45) * 0.25 * overheadFactor;
    const camY = lerp(baseCamY, 10.65, overheadFactor);
    const camZ = lerp(baseCamZ, 7.65, overheadFactor);

    const lookY = lerp(baseLookY, 4.72, overheadFactor);
    const lookZ = lerp(0.0, -0.18, overheadFactor);

    camera.fov = lerp(29.0, 27.5, overheadFactor);
    camera.updateProjectionMatrix();
    camera.position.set(camX, camY, camZ);
    _lookAt.set(0, lookY, lookZ);
    camera.lookAt(_lookAt);
  };

  /**
   * Renders the full 9:16 composite frame onto `ctx2d`:
   * Clean studio cyclorama / obsidian abyss gradient backdrop + transparent WebGL 3D flask & octopus pass.
   * Zero text overlays (100% pure photorealistic product cinema per user request!).
   */
  const renderCompositeFrame = (
    ctx2d: CanvasRenderingContext2D,
    outW: number,
    outH: number,
    tSec: number
  ) => {
    resizeWebGL(outW, outH, 1);
    updateSceneAtTime(tSec);

    const t = ((tSec % OCTOPUS_FILM_DURATION) + OCTOPUS_FILM_DURATION) % OCTOPUS_FILM_DURATION;
    const brightness = computeStudioBrightness(t);

    // 1. Studio Cyclorama <-> Obsidian Abyss Radial Gradient Background
    // High-key soft studio white/silver (#e6eaec center -> #c6ccd0 edges) smoothly fading into deep abyssal black (#070b0d -> #010203)
    const centerR = Math.round(lerp(8, 232, brightness));
    const centerG = Math.round(lerp(13, 236, brightness));
    const centerB = Math.round(lerp(15, 238, brightness));

    const edgeR = Math.round(lerp(1, 198, brightness));
    const edgeG = Math.round(lerp(3, 203, brightness));
    const edgeB = Math.round(lerp(4, 207, brightness));

    const bgGrad = ctx2d.createRadialGradient(
      outW * 0.5,
      outH * 0.46,
      outW * 0.08,
      outW * 0.5,
      outH * 0.5,
      outH * 0.68
    );
    bgGrad.addColorStop(0, `rgb(${centerR}, ${centerG}, ${centerB})`);
    bgGrad.addColorStop(1, `rgb(${edgeR}, ${edgeG}, ${edgeB})`);
    ctx2d.fillStyle = bgGrad;
    ctx2d.fillRect(0, 0, outW, outH);

    // 2. Render Transparent 3D WebGL Pass (Matte Black Lizzard Flask + 8 Tentacles + 480 Suckers + Liquid Drips)
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(scene, camera);
    ctx2d.drawImage(renderer.domElement, 0, 0, outW, outH);

    // 3. Subtle Cinematic Optical Edge Vignette (adds macro lens depth with zero text or graphics!)
    const vigAlpha = lerp(0.36, 0.14, brightness);
    const vig = ctx2d.createRadialGradient(
      outW * 0.5,
      outH * 0.5,
      outW * 0.34,
      outW * 0.5,
      outH * 0.5,
      outH * 0.72
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, `rgba(2, 5, 7, ${vigAlpha.toFixed(3)})`);
    ctx2d.fillStyle = vig;
    ctx2d.fillRect(0, 0, outW, outH);
  };

  return {
    renderCompositeFrame,
    resizeWebGL,
    setLogoImage,
    setHeroFinish,
    dispose: () => {
      octopusRig.dispose();
      bottleRig.dispose();
      textures.dispose();
      brightEnvRT.dispose();
      abyssalEnvRT.dispose();
      renderer.dispose();
    },
  };
}
