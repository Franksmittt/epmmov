import * as THREE from 'three';
import {
  createLizzardBottle,
  LIZZARD_FINISHES,
  LizzardBottleRig,
  LizzardFinishId,
} from './lizzardBottleGeometry';
import { createLizzardTextures, LizzardTextureBundle } from './lizzardTextures';
import { MACRO_DROPS_DURATION } from '../../audio/lizzardEditorialAudio';
import { CommercialActMeta } from './lizzardCommercialScene';

export const LIZZARD_MACRO_DROPS_ACTS: CommercialActMeta[] = [
  {
    id: 1,
    title: 'Corner Diagonal Rise',
    subtitle: 'Tilted +21° flask peeking in from lower-right against clean overcast grey',
    startSec: 0.0,
    endSec: 1.04,
    cameraNote: 'Clean minimalist negative space · smooth upward diagonal glide',
  },
  {
    id: 2,
    title: 'Macro Lid & Fluted Cap Hero',
    subtitle: 'Beat cut at 1.04s · extreme close-up over matte fluted cap & collar',
    startSec: 1.04,
    endSec: 3.04,
    cameraNote: '24° overhead macro lens · crisp studio sheen across hinged chug lid',
  },
  {
    id: 3,
    title: 'Left-Edge Silhouette Macro',
    subtitle: 'Beat cut at 3.04s · crisp rim-lit left profile & powder-coat curve',
    startSec: 3.04,
    endSec: 5.04,
    cameraNote: 'Ultra-tight left profile glide · embossed Lizzard shield sweep',
  },
  {
    id: 4,
    title: 'Right-Edge Specular Macro',
    subtitle: 'Beat cut at 5.04s · bright vertical softbox sheen along curved flank',
    startSec: 5.04,
    endSec: 8.04,
    cameraNote: 'Ultra-tight right profile glide · clean studio highlight sweep',
  },
  {
    id: 5,
    title: 'Wide Diagonal Zoom-Out Lock',
    subtitle: 'Beat cut at 8.04s · dramatic decelerating pull-back into full hero frame',
    startSec: 8.04,
    endSec: MACRO_DROPS_DURATION,
    cameraNote: 'Tight moody start pulling smoothly wide into floating +18° hero reveal',
  },
];

export function getMacroDropsActForTime(t: number): CommercialActMeta {
  const clamped = Math.max(0, Math.min(MACRO_DROPS_DURATION - 0.001, t));
  for (let i = LIZZARD_MACRO_DROPS_ACTS.length - 1; i >= 0; i--) {
    if (clamped >= LIZZARD_MACRO_DROPS_ACTS[i].startSec) {
      return LIZZARD_MACRO_DROPS_ACTS[i];
    }
  }
  return LIZZARD_MACRO_DROPS_ACTS[0];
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
function easeInOutCubic(t: number): number {
  const u = clamp01(t);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

/**
 * High-key editorial macro studio PMREM matching the Ape Bräu video:
 * - Bright crisp overhead + side strip softboxes that ignite sparkling white specular dots inside every 3D water bead
 * - Strategic dark negative-fill flags on opposite side so dark/matte flasks retain bold 3D contrast on light grey!
 */
function buildMacroStudioEnv(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#202428');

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

  // Bright sculptural right-front key strip (creates dazzling specular highlights on water beads & shoulder!)
  addPanel(4.2, 16.5, [6.2, 3.8, 6.2], [0, 3.0, 0], '#ffffff', 4.0);
  // Crisp bright left back-rim strip (backlights edge-silhouette water droplets in Shot 3!)
  addPanel(2.4, 16.5, [-7.8, 3.5, -2.5], [0, 3.0, 0], '#f4f9ff', 3.6);
  // Crisp bright right back-rim strip (backlights edge-silhouette droplets in Shot 4!)
  addPanel(2.4, 16.5, [7.8, 3.5, -2.5], [0, 3.0, 0], '#f4f9ff', 3.4);
  // Wide overhead macro lightbox illuminating the wet hinged chug lid & fluted cap in Shot 2!
  addPanel(8.5, 6.5, [-0.5, 11.2, 2.2], [0, 4.5, 0], '#ffffff', 3.2);
  // Strategic negative-fill black flag for crisp droplet edge refraction & dark shadow depth
  addPanel(4.8, 17.0, [-5.6, 3.0, 5.4], [0, 3.0, 0], '#030405', 1.0);
  // Clean bright studio lower bounce
  addPanel(12.0, 12.0, [0, -8.5, 2.0], [0, 0, 0], '#cfd6dc', 1.35);

  const rt = pmrem.fromScene(envScene, 0.03);
  pmrem.dispose();
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
  return rt;
}


export interface LizzardMacroDropsDirector {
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

export function createLizzardMacroDropsDirector(
  initialWidth = 540,
  initialHeight = 960,
  initialFinishId: LizzardFinishId = 'matte-black'
): LizzardMacroDropsDirector {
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
  renderer.toneMappingExposure = 1.07;
  renderer.shadowMap.enabled = false;

  const scene = new THREE.Scene();
  scene.background = null;

  const envRT = buildMacroStudioEnv(renderer);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.96;

  const camera = new THREE.PerspectiveCamera(28, initialWidth / initialHeight, 0.1, 100);
  camera.position.set(0, 0, 14.5);
  camera.lookAt(0, 0, 0);

  const maxAniso = isSoftwareGl ? 2 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const textures: LizzardTextureBundle = createLizzardTextures(maxAniso);
  const initialSpec =
    LIZZARD_FINISHES.find((f) => f.id === initialFinishId) ?? LIZZARD_FINISHES[0];

  // Center pivot around bottle geometric midpoint (y = 3.02) so signature +18°–22° editorial tilts rotate cleanly!
  const heroPivot = new THREE.Group();
  heroPivot.name = 'MacroHeroPivot';
  const bottleRig: LizzardBottleRig = createLizzardBottle(textures, initialSpec);
  bottleRig.root.position.y = -3.02;
  bottleRig.setHandleAngleDeg(4);
  bottleRig.setSpoutOpenFactor(0);
  bottleRig.setChugCapPopFactor(0);
  bottleRig.setLidUnscrewFactor(0);
  bottleRig.setCondensationFactor(0); // Clean dry powder-coated finish with zero droplets
  heroPivot.add(bottleRig.root);
  scene.add(heroPivot);

  // --- High-Key Macro Commercial Lighting Rig ---
  const hemiLight = new THREE.HemisphereLight('#f4f7fa', '#464d54', 0.62);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#ffffff', 2.8);
  keyLight.position.set(6.5, 6.2, 6.4);
  scene.add(keyLight);

  const rimLeft = new THREE.DirectionalLight('#eef6ff', 2.4);
  rimLeft.position.set(-7.6, 3.8, -3.2);
  scene.add(rimLeft);

  const rimRight = new THREE.DirectionalLight('#eef6ff', 2.4);
  rimRight.position.set(7.6, 3.8, -3.2);
  scene.add(rimRight);

  const topSpec = new THREE.DirectionalLight('#ffffff', 2.1);
  topSpec.position.set(-1.2, 11.2, 3.2);
  scene.add(topSpec);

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
    const t = ((timeSec % MACRO_DROPS_DURATION) + MACRO_DROPS_DURATION) % MACRO_DROPS_DURATION;

    // 1. Clean Crisp Overcast Light-Grey Editorial Studio Sweep (Zero Floor, Zero Text!)
    const bgGrad = ctx.createLinearGradient(0, 0, outW * 0.85, outH);
    bgGrad.addColorStop(0.0, '#d2d5d7');
    bgGrad.addColorStop(0.55, '#dcdfe0');
    bgGrad.addColorStop(1.0, '#e6e8e9');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, outW, outH);

    // Ensure WebGL buffer matches output cleanly
    const targetGlW = Math.min(outW, isSoftwareGl ? 540 : 1080);
    const targetGlH = Math.round(targetGlW * (outH / outW));
    if (glCanvas.width !== targetGlW || glCanvas.height !== targetGlH) {
      renderer.setPixelRatio(1);
      renderer.setSize(targetGlW, targetGlH, false);
      camera.aspect = targetGlW / targetGlH;
      camera.updateProjectionMatrix();
    }

    if (t < 1.04) {
      // ================================================================
      // SHOT 1 (0.00s – 1.04s): Lower-Right Corner Diagonal Peek & Glide Upward
      // ================================================================
      const u = easeOutCubic(seg(t, 0.0, 1.04));
      camera.fov = 29;
      camera.updateProjectionMatrix();
      camera.position.set(0, 0.2, 14.2);
      camera.lookAt(0, 0, 0);

      // Enters smoothly from lower-right corner leaning +21° left
      heroPivot.position.set(lerp(2.75, 1.35, u), lerp(-3.85, -1.65, u), 0);
      heroPivot.rotation.set(0.14, lerp(-0.35, 0.18, u), 0.37);

      keyLight.position.set(6.5, 6.2, 6.2);
      keyLight.intensity = 2.7;
      rimLeft.intensity = 2.2;
      rimRight.intensity = 2.2;
    } else if (t < 3.04) {
      // ================================================================
      // SHOT 2 (1.04s – 3.04s): Extreme Overhead Macro on Wet Hinged Chug Lid & Fluted Cap!
      // ================================================================
      const u = seg(t, 1.04, 3.04);
      const smoothU = lerp(u, easeInOutCubic(u), 0.45);

      camera.fov = 27.5;
      camera.updateProjectionMatrix();
      // Looking ~24° downward right onto the condensation-beaded lid, cap & collar!
      camera.position.set(lerp(-0.25, 0.35, smoothU), lerp(4.65, 4.15, smoothU), lerp(5.75, 6.15, smoothU));
      camera.lookAt(lerp(0.15, -0.05, smoothU), lerp(2.05, 1.75, smoothU), 0);

      heroPivot.position.set(lerp(0.18, -0.16, smoothU), lerp(-0.18, 0.22, smoothU), 0);
      heroPivot.rotation.set(0.08, lerp(-0.55, 0.42, smoothU), 0.31);

      keyLight.position.set(5.4, 8.8, 5.2);
      keyLight.intensity = 3.0;
      rimLeft.intensity = 2.6;
      rimRight.intensity = 2.4;
      topSpec.intensity = 2.55;
    } else if (t < 5.04) {
      // ================================================================
      // SHOT 3 (3.04s – 5.04s): Extreme Left-Edge Silhouette Macro (Droplets + Embossed Shield!)
      // ================================================================
      const u = seg(t, 3.04, 5.04);
      const smoothU = lerp(u, easeInOutCubic(u), 0.35);

      camera.fov = 26.5;
      camera.updateProjectionMatrix();
      // Ultra-close macro on the LEFT curved edge of the tilted flask so beads protrude in silhouette!
      camera.position.set(-0.35, lerp(-0.25, -0.95, smoothU), lerp(5.15, 5.45, smoothU));
      camera.lookAt(-0.12, lerp(-0.35, -1.05, smoothU), 0);

      // Shifted right-of-center so bright overcast grey studio wall frames the left beaded curve!
      heroPivot.position.set(lerp(0.82, 0.58, smoothU), lerp(0.55, 0.15, smoothU), 0);
      heroPivot.rotation.set(0.04, lerp(0.52, -0.28, smoothU), 0.27);

      // Strong left backlight igniting every translucent bead along the left silhouette edge!
      keyLight.position.set(5.8, 4.2, 6.2);
      keyLight.intensity = 2.6;
      rimLeft.intensity = 3.5;
      rimRight.intensity = 1.9;
      topSpec.intensity = 1.8;
    } else if (t < 8.04) {
      // ================================================================
      // SHOT 4 (5.04s – 8.04s): Extreme Right-Edge Backlit Specular Macro Glide!
      // ================================================================
      const u = seg(t, 5.04, 8.04);
      const smoothU = lerp(u, easeInOutCubic(u), 0.35);

      camera.fov = 26.5;
      camera.updateProjectionMatrix();
      // Ultra-close macro on the RIGHT curved edge catching dazzling specular sheen & sliding drops!
      camera.position.set(0.35, lerp(-0.15, -1.35, smoothU), lerp(5.18, 5.55, smoothU));
      camera.lookAt(0.10, lerp(-0.25, -1.45, smoothU), 0);

      // Shifted left-of-center so bright light-grey wall frames the right beaded curve & bottom corner fillet!
      heroPivot.position.set(lerp(-0.74, -0.62, smoothU), lerp(0.45, 0.85, smoothU), 0);
      heroPivot.rotation.set(0.03, lerp(-0.35, 0.45, smoothU), 0.24);

      keyLight.position.set(6.8, 4.8, 5.2);
      keyLight.intensity = 3.15;
      rimLeft.intensity = 1.8;
      rimRight.intensity = 3.6;
      topSpec.intensity = 1.9;
    } else {
      // ================================================================
      // SHOT 5 (8.04s – 11.52s): Dramatic Decelerating Zoom-Out Hero Reveal!
      // ================================================================
      const u = seg(t, 8.04, MACRO_DROPS_DURATION);
      const pullOut = easeOutQuart(u);
      const turnEase = easeOutCubic(u);

      camera.fov = lerp(27.0, 29.5, pullOut);
      camera.updateProjectionMatrix();
      // Starts tight & dramatic (camZ = 8.4) -> decelerates smoothly all the way out to iconic hero framing (18.8)!
      camera.position.set(
        lerp(-0.45, 0.0, pullOut),
        lerp(-0.55, 0.05, pullOut),
        lerp(8.4, 18.8, pullOut)
      );
      camera.lookAt(0, lerp(-0.35, 0.0, pullOut), 0);

      heroPivot.position.set(0, lerp(0.15, 0.0, pullOut), 0);
      // Turns smoothly out of dramatic side-shadow into full bright key light, locked at signature +18.5° diagonal!
      heroPivot.rotation.set(
        lerp(0.08, 0.02, pullOut),
        lerp(1.18, -0.06, turnEase),
        lerp(0.35, 0.31, pullOut)
      );

      keyLight.position.set(lerp(8.2, 6.2, pullOut), 6.2, lerp(3.4, 6.8, pullOut));
      keyLight.intensity = lerp(2.2, 2.9, pullOut);
      rimLeft.intensity = 2.4;
      rimRight.intensity = 2.5;
      topSpec.intensity = 2.1;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(scene, camera);
    ctx.drawImage(glCanvas, 0, 0, outW, outH);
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
