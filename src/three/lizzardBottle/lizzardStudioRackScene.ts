import * as THREE from 'three';
import {
  createLizzardBottle,
  LIZZARD_FINISHES,
  LizzardBottleRig,
  LizzardFinishId,
} from './lizzardBottleGeometry';
import { createLizzardTextures, LizzardTextureBundle } from './lizzardTextures';
import { STUDIO_RACK_DURATION } from '../../audio/lizzardEditorialAudio';
import { CommercialActMeta } from './lizzardCommercialScene';

export const LIZZARD_STUDIO_RACK_ACTS: CommercialActMeta[] = [
  {
    id: 1,
    title: 'Macro Emboss Sweep',
    subtitle: 'Tight lower-barrel silhouette · raking right softbox across Lizzard shield',
    startSec: 0.0,
    endSec: 2.867,
    cameraNote: 'Macro telephoto close-up · slow axial turn sweeping embossed shield through key',
  },
  {
    id: 2,
    title: 'Optical Rack-Focus Reveal',
    subtitle: 'Hard beat cut at 2.87s · creamy lens bokeh pulling razor-sharp',
    startSec: 2.867,
    endSec: 3.9,
    cameraNote: 'Full-height portrait framing · cinema lens focus pull on matte grey void',
  },
  {
    id: 3,
    title: 'Floating Wide-Mouth Unscrew',
    subtitle: 'Precision lid levitates straight upward exposing brushed stainless threads',
    startSec: 3.9,
    endSec: STUDIO_RACK_DURATION,
    cameraNote: 'Slow continuous turntable · smooth lid separation with sculptural side shadow',
  },
];

export function getStudioRackActForTime(t: number): CommercialActMeta {
  const clamped = Math.max(0, Math.min(STUDIO_RACK_DURATION - 0.001, t));
  for (let i = LIZZARD_STUDIO_RACK_ACTS.length - 1; i >= 0; i--) {
    if (clamped >= LIZZARD_STUDIO_RACK_ACTS[i].startSec) {
      return LIZZARD_STUDIO_RACK_ACTS[i];
    }
  }
  return LIZZARD_STUDIO_RACK_ACTS[0];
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
function easeInOutCubic(t: number): number {
  const u = clamp01(t);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

/**
 * Minimalist single-side sculptural studio PMREM matching the Stanley matte grey film:
 * - Deep velvet negative-fill black on the front-left so the left half falls into rich dark shadow
 * - Broad silky vertical softbox on the right flank creating a smooth specular gradient
 * - Razor-thin left back-rim strip carving the left contour cleanly off the matte grey wall
 */
function buildStudioRackEnv(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#25262a');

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

  // Primary tall right-side softbox (smooth vertical highlight wrapping right half of flask!)
  addPanel(4.6, 17.0, [7.2, 3.2, 5.4], [0, 3.0, 0], '#f8f9fc', 3.4);
  // Secondary soft upper-right wrap fill
  addPanel(5.5, 6.0, [2.8, 10.5, 4.0], [0, 3.2, 0], '#eef0f5', 1.85);
  // Crisp thin left back-rim strip separating dark left edge from charcoal-grey backdrop
  addPanel(1.2, 16.5, [-8.4, 3.0, -3.4], [0, 3.0, 0], '#cfd4de', 2.4);
  // Heavy front-left negative-fill flag (creates the signature deep shadow core on the left flank!)
  addPanel(7.5, 18.0, [-5.4, 3.0, 5.2], [0, 3.0, 0], '#030304', 1.0);
  // Subtle lower bounce under the rounded bottom fillet
  addPanel(10.0, 10.0, [2.0, -8.0, 2.0], [0, 0, 0], '#868992', 0.9);

  const rt = pmrem.fromScene(envScene, 0.036);
  pmrem.dispose();
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
  return rt;
}

export interface LizzardStudioRackDirector {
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

export function createLizzardStudioRackDirector(
  initialWidth = 540,
  initialHeight = 960,
  initialFinishId: LizzardFinishId = 'matte-black'
): LizzardStudioRackDirector {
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
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = false;

  const scene = new THREE.Scene();
  scene.background = null;

  const envRT = buildStudioRackEnv(renderer);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.92;

  const camera = new THREE.PerspectiveCamera(26, initialWidth / initialHeight, 0.1, 100);
  camera.position.set(0, 1.05, 6.45);
  camera.lookAt(0, 0.94, 0);

  const maxAniso = isSoftwareGl ? 2 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const textures: LizzardTextureBundle = createLizzardTextures(maxAniso);
  const initialSpec =
    LIZZARD_FINISHES.find((f) => f.id === initialFinishId) ?? LIZZARD_FINISHES[0];

  const bottleRig: LizzardBottleRig = createLizzardBottle(textures, initialSpec);
  bottleRig.setHandleAngleDeg(4);
  bottleRig.setSpoutOpenFactor(0);
  bottleRig.setChugCapPopFactor(0);
  bottleRig.setLidUnscrewFactor(0);
  bottleRig.setCondensationFactor(0);
  scene.add(bottleRig.root);

  // --- Sculptural Single-Side Studio Lighting Rig ---
  const hemiLight = new THREE.HemisphereLight('#e8eaf0', '#18191d', 0.34);
  scene.add(hemiLight);

  // Strong raking right-side key light (casts crisp relief shading across the 3D embossed Lizzard shield!)
  const keyRight = new THREE.DirectionalLight('#ffffff', 2.85);
  keyRight.position.set(7.5, 4.6, 5.2);
  scene.add(keyRight);

  // Subtle crisp left edge kicker separating dark left flank from the matte grey background
  const rimLeft = new THREE.DirectionalLight('#d5dae6', 1.55);
  rimLeft.position.set(-8.2, 3.2, -3.6);
  scene.add(rimLeft);

  // Top sculptural highlight catching the top of the hinged chug lid & stainless threads when unscrewed
  const topLight = new THREE.DirectionalLight('#f4f6fa', 1.35);
  topLight.position.set(1.8, 10.2, 3.5);
  scene.add(topLight);

  const setLogoImage = (img: HTMLImageElement) => {
    bottleRig.setEmbossedLogoFromImage(img, maxAniso);
  };

  const setHeroFinish = (finishId: LizzardFinishId) => {
    const spec = LIZZARD_FINISHES.find((f) => f.id === finishId);
    if (spec) bottleRig.applyFinish(spec);
  };

  const resizeWebGL = (width: number, height: number, maxPixelRatio?: number) => {
    const dpr = maxPixelRatio ?? Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const renderCompositeFrame = (
    ctx: CanvasRenderingContext2D,
    outW: number,
    outH: number,
    timeSec: number
  ) => {
    const t = ((timeSec % STUDIO_RACK_DURATION) + STUDIO_RACK_DURATION) % STUDIO_RACK_DURATION;
    const scale = outW / 1080;

    // 1. Minimalist Velvet Matte Charcoal-Grey Studio Wall (Zero Floor, Zero Text!)
    const bgGrad = ctx.createRadialGradient(
      outW * 0.56,
      outH * 0.48,
      outW * 0.08,
      outW * 0.5,
      outH * 0.5,
      outH * 0.72
    );
    bgGrad.addColorStop(0.0, '#636266');
    bgGrad.addColorStop(0.62, '#57565a');
    bgGrad.addColorStop(1.0, '#48474b');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, outW, outH);

    // Ensure WebGL buffer matches render output cleanly
    const targetGlW = Math.min(outW, isSoftwareGl ? 540 : 1080);
    const targetGlH = Math.round(targetGlW * (outH / outW));
    if (glCanvas.width !== targetGlW || glCanvas.height !== targetGlH) {
      renderer.setPixelRatio(1);
      renderer.setSize(targetGlW, targetGlH, false);
      camera.aspect = targetGlW / targetGlH;
      camera.updateProjectionMatrix();
    }

    let rackBlurPx = 0;

    if (t < 2.867) {
      // ================================================================
      // SHOT 1 (0.000s – 2.867s): Macro Lower-Barrel Emboss Sweep
      // ================================================================
      const u = seg(t, 0.0, 2.867);
      const turnEase = lerp(u, easeInOutCubic(u), 0.35);

      camera.fov = 26;
      camera.updateProjectionMatrix();
      // Tight macro framing on the lower cylinder & crisp bottom corner fillet
      camera.position.set(0, lerp(1.08, 1.12, u), lerp(6.35, 6.62, u));
      camera.lookAt(0, 1.02, 0);

      // Rotate smoothly so the 3D embossed Lizzard shield enters from right highlight -> sweeps across front!
      bottleRig.root.position.set(0, 0, 0);
      bottleRig.root.rotation.set(0, lerp(1.05, -0.08, turnEase), 0);
      bottleRig.setLidUnscrewFactor(0);
      bottleRig.setHandleAngleDeg(4);

      // Raking key highlight angled specifically to sculpt the 3D embossed shield relief
      keyRight.position.set(7.6, 3.8, 4.8);
      keyRight.intensity = 2.9;
      rimLeft.intensity = 1.5;
    } else {
      // ================================================================
      // SHOT 2 (2.867s – 6.900s): Hard Beat Cut -> Full Portrait Rack Focus + Floating Lid Unscrew!
      // ================================================================
      const shotU = seg(t, 2.867, STUDIO_RACK_DURATION);
      const focusPull = easeOutCubic(seg(t, 2.867, 3.82));
      rackBlurPx = (1 - focusPull) * 14.5 * scale;

      // Precision wide-mouth lid unscrewing smoothly upward starting right as focus snaps sharp (3.85s -> 6.90s!)
      const unscrewU = easeInOutCubic(seg(t, 3.85, STUDIO_RACK_DURATION));

      camera.fov = 25.5;
      camera.updateProjectionMatrix();
      camera.position.set(0, 3.12, lerp(16.6, 17.35, shotU));
      camera.lookAt(0, 3.12, 0);

      // Continuous smooth axial turntable spin revealing handle silhouette & embossed Lizzard shield!
      bottleRig.root.position.set(0, 0, 0);
      bottleRig.root.rotation.set(0, lerp(1.68, -0.16, shotU), 0);
      bottleRig.setLidUnscrewFactor(unscrewU * 0.88);
      bottleRig.setHandleAngleDeg(lerp(4, 14, unscrewU));

      keyRight.position.set(7.2, 5.2, 5.4);
      keyRight.intensity = 2.85;
      rimLeft.intensity = 1.65;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(scene, camera);

    // 2. Composite WebGL Pass with Authentic Cinema Lens Rack-Focus Bokeh Blur!
    ctx.save();
    if (rackBlurPx > 0.25) {
      ctx.filter = `blur(${rackBlurPx.toFixed(2)}px)`;
    }
    ctx.drawImage(glCanvas, 0, 0, outW, outH);
    ctx.restore();
  };

  return {
    renderCompositeFrame,
    resizeWebGL,
    setLogoImage,
    setHeroFinish,
    dispose: () => {
      bottleRig.dispose();
      textures.dispose();
      envRT.dispose();
      renderer.dispose();
    },
  };
}
