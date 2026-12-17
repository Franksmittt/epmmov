import * as THREE from 'three';
import {
  createLizzardBottle,
  LIZZARD_FINISHES,
  LizzardBottleRig,
  LizzardFinishId,
  LizzardFinishSpec,
} from './lizzardBottleGeometry';
import { createLizzardTextures, LizzardTextureBundle } from './lizzardTextures';
import { PAINT_POUR_DURATION } from '../../audio/lizzardEditorialAudio';
import { CommercialActMeta } from './lizzardCommercialScene';

export const LIZZARD_PAINT_POUR_ACTS: CommercialActMeta[] = [
  {
    id: 1,
    title: 'Cap & Collar Glossy Paint Pour',
    subtitle: '0.00s–2.47s · Thick glossy paint cascading down over the invisible lid, handle & shoulder',
    startSec: 0.0,
    endSec: 2.467,
    cameraNote: 'Soft mint studio halo · sculpted syrupy drip edge flowing downward in mid-air',
  },
  {
    id: 2,
    title: 'Berry-Magenta Mid-Air Cut',
    subtitle: '2.47s–3.43s · Hard beat cut into rich magenta world as glossy paint coats upper silhouette',
    startSec: 2.467,
    endSec: 3.433,
    cameraNote: 'Mid-wide centered portrait · floating liquid-coated Lizzard chug cap',
  },
  {
    id: 3,
    title: 'Mint Upper-Barrel Cascade',
    subtitle: '3.43s–4.33s · Hard beat cut back to radiant mint · paint curtain sliding down cylinder',
    startSec: 3.433,
    endSec: 4.333,
    cameraNote: 'Centered vertical framing · glossy liquid shell enveloping the tapered shoulder',
  },
  {
    id: 4,
    title: 'Lower-Barrel Close-Up & Base Ripple',
    subtitle: '4.33s–5.83s · Tight lower-body macro as paint hits bottom fillet and blooms into glossy rim',
    startSec: 4.333,
    endSec: 5.833,
    cameraNote: 'Macro low framing · thick liquid bead reaching base & rippling outward',
  },
  {
    id: 5,
    title: 'Full Portrait Top-Down Matte Drain',
    subtitle: '5.83s–7.80s · Hard cut to mint full portrait · glossy coat draining downward off lid & shoulder',
    startSec: 5.833,
    endSec: 7.8,
    cameraNote: 'Full hero portrait · crisp matte cap & collar emerging from glossy wet sheen',
  },
  {
    id: 6,
    title: 'Hero Matte Reveal & Crest Emergence',
    subtitle: '7.80s–11.50s · Final beat cut · glossy coat drains past embossed Lizzard crest into pure matte lock',
    startSec: 7.8,
    endSec: PAINT_POUR_DURATION,
    cameraNote: 'Pure matte powder-coat hero reveal · zero text overlays',
  },
];

export function getPaintPourActForTime(t: number): CommercialActMeta {
  const clamped = Math.max(0, Math.min(PAINT_POUR_DURATION - 0.001, t));
  for (let i = LIZZARD_PAINT_POUR_ACTS.length - 1; i >= 0; i--) {
    if (clamped >= LIZZARD_PAINT_POUR_ACTS[i].startSec) {
      return LIZZARD_PAINT_POUR_ACTS[i];
    }
  }
  return LIZZARD_PAINT_POUR_ACTS[0];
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

/** Curated studio glow backdrops calibrated per Lizzard finish so every colorway looks editorial-grade! */
interface PaintWorldPalette {
  bgCenter: string;
  bgMid: string;
  bgEdge: string;
  wetTintHex: string;
  puddleHex: string;
  hemiSky: string;
  hemiGround: string;
  rimHex: string;
}

const WORLD_A_MINT: PaintWorldPalette = {
  bgCenter: '#e2f7e4',
  bgMid: '#bfe7c5',
  bgEdge: '#9fd8aa',
  wetTintHex: '#d9f2dd',
  puddleHex: '#b9dec0',
  hemiSky: '#f0fff2',
  hemiGround: '#72a87c',
  rimHex: '#e6ffea',
};

function getHeroWorldPalette(finishId: LizzardFinishId): PaintWorldPalette {
  switch (finishId) {
    case 'hot-pink':
      return {
        bgCenter: '#f26ca9',
        bgMid: '#dc4586',
        bgEdge: '#b82d6b',
        wetTintHex: '#cc2f74',
        puddleHex: '#ba2868',
        hemiSky: '#ffd9ea',
        hemiGround: '#7d1c48',
        rimHex: '#ffc2de',
      };
    case 'ocean-blue':
      return {
        bgCenter: '#5bc8ff',
        bgMid: '#1c96e6',
        bgEdge: '#076ab5',
        wetTintHex: '#0d7ed4',
        puddleHex: '#0a6cb8',
        hemiSky: '#dcf5ff',
        hemiGround: '#0a4375',
        rimHex: '#bfe8ff',
      };
    case 'olive-green':
      return {
        bgCenter: '#98bd8e',
        bgMid: '#688c60',
        bgEdge: '#43613e',
        wetTintHex: '#4b6347',
        puddleHex: '#3f573b',
        hemiSky: '#ecffe8',
        hemiGround: '#293d26',
        rimHex: '#d5f2cf',
      };
    case 'pastel-ombre':
      return {
        bgCenter: '#fce1eb',
        bgMid: '#d5e4f2',
        bgEdge: '#9fcce6',
        wetTintHex: '#f0c6d8',
        puddleHex: '#a8d3e8',
        hemiSky: '#fff5f9',
        hemiGround: '#6f9cb8',
        rimHex: '#ffffff',
      };
    case 'charcoal-ombre':
      return {
        bgCenter: '#9ca3ad',
        bgMid: '#69707a',
        bgEdge: '#3e434b',
        wetTintHex: '#50555e',
        puddleHex: '#363a42',
        hemiSky: '#eef2f7',
        hemiGround: '#24272d',
        rimHex: '#dce4f0',
      };
    case 'matte-black':
    default:
      return {
        bgCenter: '#f26ca9',
        bgMid: '#dc4586',
        bgEdge: '#b82d6b',
        wetTintHex: '#181a1f',
        puddleHex: '#15171c',
        hemiSky: '#ffe3f0',
        hemiGround: '#591636',
        rimHex: '#ffd1e6',
      };
  }
}

/** High-gloss studio softbox PMREM engineered for creamy liquid-enamel vertical specular ribbons! */
function buildPaintStudioEnv(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#2c3035');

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

  // Two razor-clean vertical softbox strips (creates the iconic Chilly's dual vertical glossy highlights!)
  addPanel(2.8, 19.0, [-5.6, 2.0, 6.2], [0, 2.0, 0], '#ffffff', 4.6);
  addPanel(2.2, 19.0, [6.4, 2.0, 5.8], [0, 2.0, 0], '#ffffff', 4.0);
  // Wide translucent back-glow panels
  addPanel(7.5, 16.0, [0, 2.5, -8.5], [0, 2.0, 0], '#f6f8fa', 2.4);
  // Crisp overhead canopy highlighting the glossy dripping chug cap
  addPanel(8.0, 8.0, [0, 12.0, 2.5], [0, 3.0, 0], '#ffffff', 3.4);
  // Strategic dark vertical negative-fill pillars for liquid specular separation
  addPanel(2.8, 18.0, [-1.4, 2.0, 8.2], [0, 2.0, 0], '#0a0b0d', 1.0);
  addPanel(2.6, 18.0, [2.6, 2.0, 8.0], [0, 2.0, 0], '#0a0b0d', 1.0);

  const rt = pmrem.fromScene(envScene, 0.025);
  pmrem.dispose();
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
  return rt;
}

interface PaintShaderUniforms {
  uPaintFrontY: { value: number };
  uDryingFrontY: { value: number };
  uPaintTime: { value: number };
  uWetTint: { value: THREE.Color };
}

/**
 * Injects the glossy liquid-paint pour & matte-drain GLSL extension onto all PBR materials
 * of a Lizzard bottle rig without touching the shared bottle geometry module.
 * - Below `uPaintFrontY + wave`: discarded (invisible until coated by cascading paint!)
 * - Right above `uPaintFrontY`: syrupy outward vertex bulge forming a thick rounded drip lip
 * - Below `uDryingFrontY + wave`: ultra-glossy liquid enamel (`roughness -> 0.045`)
 * - Above `uDryingFrontY + wave`: authentic dry matte powder-coated Lizzard finish!
 */
function attachPaintPourShader(
  root: THREE.Object3D,
  uniforms: PaintShaderUniforms
): void {
  const seen = new Set<THREE.Material>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    const matList = Array.isArray(mesh.material) ? mesh.material : [mesh.material];

    for (const mat of matList) {
      if (seen.has(mat)) continue;
      seen.add(mat);

      if (
        mat instanceof THREE.MeshStandardMaterial ||
        mat instanceof THREE.MeshPhysicalMaterial
      ) {
        // DoubleSide ensures the hollow bottom edge of the cascading paint shell stays solid & volumetric!
        mat.side = THREE.DoubleSide;
        mat.customProgramCacheKey = () => 'lizzard-paint-pour-morph-v1';

        mat.onBeforeCompile = (shader) => {
          shader.uniforms.uPaintFrontY = uniforms.uPaintFrontY;
          shader.uniforms.uDryingFrontY = uniforms.uDryingFrontY;
          shader.uniforms.uPaintTime = uniforms.uPaintTime;
          shader.uniforms.uWetTint = uniforms.uWetTint;

          shader.vertexShader =
            `
            uniform float uPaintFrontY;
            uniform float uDryingFrontY;
            uniform float uPaintTime;
            varying vec3 vBottleWorldPos;
            ` +
            shader.vertexShader.replace(
              '#include <begin_vertex>',
              `
              #include <begin_vertex>
              vec3 _bWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
              vBottleWorldPos = _bWorld;
              float _vAng = atan(_bWorld.x, _bWorld.z);
              float _vWave = 0.24 * sin(_vAng * 3.0 + 0.7) + 0.14 * sin(_vAng * 5.0 - 1.3) + 0.06 * cos(_vAng * 7.0 + uPaintTime * 1.4);
              float _vCurY = _bWorld.y + 3.02;
              // Thick syrupy rounded drip lip right at the descending paint edge
              float _dripDist = _vCurY - (uPaintFrontY + _vWave);
              float _dripBulge = smoothstep(0.34, 0.0, abs(_dripDist - 0.10)) * step(-0.04, _dripDist) * step(0.05, uPaintFrontY);
              // Subtle glossy paint meniscus ridge sliding down during the matte-drain phase
              float _dWaveV = 0.17 * sin(_vAng * 3.0 - 0.5) + 0.09 * sin(_vAng * 6.0 + 1.1);
              float _drainBulge = smoothstep(0.20, 0.0, abs(_vCurY - (uDryingFrontY + _dWaveV))) * step(0.05, uDryingFrontY) * step(uDryingFrontY, 6.2);
              transformed += objectNormal * (_dripBulge * 0.042 + _drainBulge * 0.022);
              `
            );

          shader.fragmentShader =
            `
            uniform float uPaintFrontY;
            uniform float uDryingFrontY;
            uniform float uPaintTime;
            uniform vec3 uWetTint;
            varying vec3 vBottleWorldPos;
            ` +
            shader.fragmentShader
              .replace(
                '#include <clipping_planes_fragment>',
                `
                #include <clipping_planes_fragment>
                float _pAng = atan(vBottleWorldPos.x, vBottleWorldPos.z);
                float _pWave = 0.24 * sin(_pAng * 3.0 + 0.7) + 0.14 * sin(_pAng * 5.0 - 1.3) + 0.06 * cos(_pAng * 7.0 + uPaintTime * 1.4);
                float _pCurY = vBottleWorldPos.y + 3.02;
                if (_pCurY < uPaintFrontY + _pWave) discard;
                `
              )
              .replace(
                '#include <color_fragment>',
                `
                #include <color_fragment>
                float _dWaveC = 0.17 * sin(_pAng * 3.0 - 0.5) + 0.09 * sin(_pAng * 6.0 + 1.1) + 0.04 * cos(_pAng * 8.0 - uPaintTime * 1.1);
                float _wetMaskC = 1.0 - smoothstep(uDryingFrontY + _dWaveC - 0.06, uDryingFrontY + _dWaveC + 0.06, _pCurY);
                float _meniscusGlow = smoothstep(0.11, 0.0, abs(_pCurY - (uDryingFrontY + _dWaveC))) * step(0.05, uDryingFrontY) * step(uDryingFrontY, 6.2);
                float _lipGloss = smoothstep(0.16, 0.0, abs(_pCurY - (uPaintFrontY + _pWave) - 0.08)) * step(0.05, uPaintFrontY);
                diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb, uWetTint, 0.28), _wetMaskC);
                diffuseColor.rgb += vec3(0.085) * (_meniscusGlow + _lipGloss * 0.7);
                `
              )
              .replace(
                '#include <roughnessmap_fragment>',
                `
                #include <roughnessmap_fragment>
                float _dWaveR = 0.17 * sin(_pAng * 3.0 - 0.5) + 0.09 * sin(_pAng * 6.0 + 1.1) + 0.04 * cos(_pAng * 8.0 - uPaintTime * 1.1);
                float _wetMaskR = 1.0 - smoothstep(uDryingFrontY + _dWaveR - 0.06, uDryingFrontY + _dWaveR + 0.06, _pCurY);
                roughnessFactor = mix(roughnessFactor, 0.04, _wetMaskR);
                `
              );
        };
        mat.needsUpdate = true;
      }
    }
  });
}

/**
 * Sculpted wavy organic glossy paint-puddle collar ring right under the bottle base (zero floor plane!).
 * Blossoms organically outward at Shot 4 (t=5.00s) and settles into a delicate shimmering paint rim in Shots 5–6.
 */
function createOrganicPaintCollar(): {
  mesh: THREE.Mesh;
  mat: THREE.MeshPhysicalMaterial;
  update: (expand01: number, tSec: number, colorHex: string) => void;
  dispose: () => void;
} {
  // Custom sculpted lobed pancake ring around radius 0.92 -> 1.95
  const segR = 64;
  const segT = 10;
  const geo = new THREE.RingGeometry(0.75, 1.85, segR, segT);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const basePos = new Float32Array(pos.array.length);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    const a = Math.atan2(z, x);
    const rNorm = clamp01((r - 0.75) / (1.85 - 0.75));
    // Organic paint-splatter lobes along outer perimeter + raised glossy rolled bead lip!
    const lobe = 1.0 + 0.22 * Math.sin(a * 5.0 + 0.4) + 0.12 * Math.cos(a * 8.0 - 1.1);
    const nx = Math.cos(a) * lerp(0.75, 1.85 * lobe, rNorm);
    const nz = Math.sin(a) * lerp(0.75, 1.85 * lobe, rNorm);
    const beadH = Math.sin(rNorm * Math.PI) * 0.095 + (1 - rNorm) * 0.06;
    pos.setXYZ(i, nx, beadH, nz);
    basePos[i * 3] = nx;
    basePos[i * 3 + 1] = beadH;
    basePos[i * 3 + 2] = nz;
  }
  geo.computeVertexNormals();

  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#c83476'),
    metalness: 0.05,
    roughness: 0.035,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 2.8,
    transparent: true,
    opacity: 0.95,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'OrganicPaintPuddleCollar';
  mesh.position.set(0, -3.02, 0);
  mesh.visible = false;

  const update = (expand01: number, tSec: number, colorHex: string) => {
    if (expand01 <= 0.005) {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;
    mat.color.set(colorHex);
    const sc = lerp(0.54, 1.18, easeOutCubic(expand01));
    mesh.scale.set(sc, lerp(1.15, 0.55, expand01), sc);
    mesh.rotation.y = Math.sin(tSec * 0.6) * 0.08;
  };

  return {
    mesh,
    mat,
    update,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

export interface LizzardPaintPourDirector {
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

export function createLizzardPaintPourDirector(
  initialWidth = 540,
  initialHeight = 960,
  initialFinishId: LizzardFinishId = 'hot-pink'
): LizzardPaintPourDirector {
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

  const envRT = buildPaintStudioEnv(renderer);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 1.05;

  const camera = new THREE.PerspectiveCamera(27, initialWidth / initialHeight, 0.1, 100);
  camera.position.set(0, 0, 16.0);
  camera.lookAt(0, 0, 0);

  const maxAniso = isSoftwareGl ? 2 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const textures: LizzardTextureBundle = createLizzardTextures(maxAniso);

  const getSpec = (id: LizzardFinishId): LizzardFinishSpec =>
    LIZZARD_FINISHES.find((f) => f.id === id) ?? LIZZARD_FINISHES[0];

  // Shared live uniforms driving the glossy paint cascade & top-down matte drain
  const paintUniforms: PaintShaderUniforms = {
    uPaintFrontY: { value: 6.2 },
    uDryingFrontY: { value: 7.0 },
    uPaintTime: { value: 0 },
    uWetTint: { value: new THREE.Color('#d9f2dd') },
  };

  let heroFinish: LizzardFinishId = initialFinishId;
  // World A contrast colorway (Pastel Ombre against Mint, or Olive Green if hero is Pastel Ombre)
  const getWorldAFinish = (h: LizzardFinishId): LizzardFinishId =>
    h === 'pastel-ombre' ? 'olive-green' : 'pastel-ombre';

  // World A Bottle (Soft Mint Shots 1, 3, 5)
  const pivotA = new THREE.Group();
  const rigA: LizzardBottleRig = createLizzardBottle(textures, getSpec(getWorldAFinish(heroFinish)));
  rigA.root.position.y = -3.02;
  rigA.setHandleAngleDeg(8);
  rigA.setSpoutOpenFactor(0);
  rigA.setChugCapPopFactor(0);
  rigA.setLidUnscrewFactor(0);
  rigA.setCondensationFactor(0);
  attachPaintPourShader(rigA.root, paintUniforms);
  pivotA.add(rigA.root);
  scene.add(pivotA);

  // World B Bottle (Hero Shots 2, 4, 6 — defaults to iconic Berry/Hot Pink or user-picked finish!)
  const pivotB = new THREE.Group();
  const rigB: LizzardBottleRig = createLizzardBottle(textures, getSpec(heroFinish));
  rigB.root.position.y = -3.02;
  rigB.setHandleAngleDeg(8);
  rigB.setSpoutOpenFactor(0);
  rigB.setChugCapPopFactor(0);
  rigB.setLidUnscrewFactor(0);
  rigB.setCondensationFactor(0);
  attachPaintPourShader(rigB.root, paintUniforms);
  pivotB.add(rigB.root);
  scene.add(pivotB);

  // Sculpted organic glossy paint-puddle collar ring at bottle base (no floor!)
  const puddleCollar = createOrganicPaintCollar();
  scene.add(puddleCollar.mesh);

  // --- Glossy Paint Studio Lighting Rig ---
  const hemiLight = new THREE.HemisphereLight('#f2fff4', '#72a87c', 0.85);
  scene.add(hemiLight);

  const keyLeft = new THREE.DirectionalLight('#ffffff', 2.8);
  keyLeft.position.set(-6.0, 5.5, 6.8);
  scene.add(keyLeft);

  const keyRight = new THREE.DirectionalLight('#ffffff', 2.4);
  keyRight.position.set(6.5, 4.8, 6.2);
  scene.add(keyRight);

  const rimBack = new THREE.DirectionalLight('#ffffff', 2.6);
  rimBack.position.set(0.0, 4.5, -8.5);
  scene.add(rimBack);

  const setLogoImage = (img: HTMLImageElement) => {
    rigA.setEmbossedLogoFromImage(img, maxAniso);
    rigB.setEmbossedLogoFromImage(img, maxAniso);
  };

  const setHeroFinish = (finishId: LizzardFinishId) => {
    heroFinish = finishId;
    rigB.applyFinish(getSpec(finishId));
    rigA.applyFinish(getSpec(getWorldAFinish(finishId)));
    // Re-ensure DoubleSide after finish updates
    attachPaintPourShader(rigA.root, paintUniforms);
    attachPaintPourShader(rigB.root, paintUniforms);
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
    const t = ((timeSec % PAINT_POUR_DURATION) + PAINT_POUR_DURATION) % PAINT_POUR_DURATION;

    // Determine active world (World A = Mint in Shots 1, 3, 5; World B = Berry/Hero in Shots 2, 4, 6!)
    const isWorldA = t < 2.467 || (t >= 3.433 && t < 4.333) || (t >= 5.833 && t < 7.8);
    const pal = isWorldA ? WORLD_A_MINT : getHeroWorldPalette(heroFinish);

    // 1. Clean Luminous Studio Gradient Backdrop (Zero Text, Zero Floor!)
    const bgGrad = ctx.createRadialGradient(
      outW * 0.56,
      outH * 0.44,
      outW * 0.04,
      outW * 0.5,
      outH * 0.5,
      outH * 0.78
    );
    bgGrad.addColorStop(0.0, pal.bgCenter);
    bgGrad.addColorStop(0.55, pal.bgMid);
    bgGrad.addColorStop(1.0, pal.bgEdge);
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

    // Apply world lighting palette
    hemiLight.color.set(pal.hemiSky);
    hemiLight.groundColor.set(pal.hemiGround);
    rimBack.color.set(pal.rimHex);
    paintUniforms.uPaintTime.value = t;
    paintUniforms.uWetTint.value.set(pal.wetTintHex);

    pivotA.visible = isWorldA;
    pivotB.visible = !isWorldA;
    const activePivot = isWorldA ? pivotA : pivotB;
    activePivot.position.set(0, 0, 0);
    activePivot.rotation.set(0, 0, 0);
    activePivot.scale.setScalar(1.0);

    let puddleExpand = 0;

    if (t < 2.467) {
      // =========================================================================
      // SHOT 1 (0.000s – 2.467s): World A (Mint) — Cap & Shoulder Glossy Paint Pour!
      // =========================================================================
      const u = easeInOutCubic(seg(t, 0.0, 2.467));
      camera.fov = 26;
      camera.updateProjectionMatrix();
      camera.position.set(0, lerp(2.25, 1.55, u), lerp(8.4, 9.6, u));
      camera.lookAt(0, lerp(2.15, 1.45, u), 0);

      // Paint cascades down from top of fluted cap (6.05) -> upper cylinder (3.25)
      paintUniforms.uPaintFrontY.value = lerp(5.98, 3.22, u);
      paintUniforms.uDryingFrontY.value = 7.5; // 100% ultra-glossy wet liquid enamel!
      activePivot.rotation.y = lerp(-0.18, 0.14, u);
    } else if (t < 3.433) {
      // =========================================================================
      // SHOT 2 (2.467s – 3.433s): World B (Berry/Hero) — Mid-Wide Floating Cap Pour!
      // =========================================================================
      const u = seg(t, 2.467, 3.433);
      camera.fov = 27;
      camera.updateProjectionMatrix();
      camera.position.set(0, 1.35, lerp(14.8, 14.2, u));
      camera.lookAt(0, 1.05, 0);

      paintUniforms.uPaintFrontY.value = lerp(4.85, 3.65, easeOutCubic(u));
      paintUniforms.uDryingFrontY.value = 7.5;
      activePivot.rotation.y = lerp(0.12, -0.06, u);
    } else if (t < 4.333) {
      // =========================================================================
      // SHOT 3 (3.433s – 4.333s): World A (Mint) — Mid-Wide Shoulder-to-Body Pour!
      // =========================================================================
      const u = seg(t, 3.433, 4.333);
      camera.fov = 27;
      camera.updateProjectionMatrix();
      camera.position.set(0, 0.85, lerp(14.4, 13.8, u));
      camera.lookAt(0, 0.55, 0);

      paintUniforms.uPaintFrontY.value = lerp(3.85, 2.35, easeOutCubic(u));
      paintUniforms.uDryingFrontY.value = 7.5;
      activePivot.rotation.y = lerp(-0.1, 0.08, u);
    } else if (t < 5.833) {
      // =========================================================================
      // SHOT 4 (4.333s – 5.833s): World B (Berry/Hero) — Lower-Barrel Macro & Base Ripple!
      // =========================================================================
      const pourU = easeOutCubic(seg(t, 4.333, 5.05));
      const poolU = seg(t, 4.98, 5.833);

      camera.fov = 25.5;
      camera.updateProjectionMatrix();
      camera.position.set(0, lerp(-1.45, -1.68, poolU), lerp(8.3, 9.1, poolU));
      camera.lookAt(0, lerp(-1.85, -2.15, poolU), 0);

      // Paint curtain slides down lower barrel & seals flush to the bottom fillet by 5.05s!
      paintUniforms.uPaintFrontY.value = lerp(1.55, -0.45, pourU);
      paintUniforms.uDryingFrontY.value = 7.5;
      puddleExpand = poolU;
    } else if (t < 7.8) {
      // =========================================================================
      // SHOT 5 (5.833s – 7.800s): World A (Mint) — Full Portrait Glossy-to-Matte Drain (Top Half)!
      // =========================================================================
      const u = seg(t, 5.833, 7.8);
      camera.fov = 28;
      camera.updateProjectionMatrix();
      camera.position.set(0, -0.05, lerp(17.8, 17.2, u));
      camera.lookAt(0, -0.1, 0);

      paintUniforms.uPaintFrontY.value = -0.5; // Full bottle silhouette visible!
      // Wavy glossy paint coat drains downward from top cap (6.2) -> mid-chest (2.65), unveiling matte lid!
      paintUniforms.uDryingFrontY.value = lerp(6.25, 2.65, easeInOutCubic(u));
      puddleExpand = lerp(0.92, 0.72, u);
      activePivot.rotation.y = lerp(-0.04, 0.03, u);
    } else {
      // =========================================================================
      // SHOT 6 (7.800s – 11.500s): World B (Hero) — Full Portrait Drain Past Lizzard Shield -> Matte Lock!
      // =========================================================================
      const drainU = easeInOutCubic(seg(t, 7.8, 10.35));
      const pushU = easeOutCubic(seg(t, 7.8, PAINT_POUR_DURATION));

      camera.fov = 28;
      camera.updateProjectionMatrix();
      camera.position.set(0, -0.05, lerp(17.5, 16.5, pushU));
      camera.lookAt(0, -0.08, 0);

      paintUniforms.uPaintFrontY.value = -0.5;
      // Glossy wet paint meniscus glides smoothly down lower barrel right over the embossed Lizzard crest (y=0.78) -> dry matte hero!
      paintUniforms.uDryingFrontY.value = lerp(2.75, -0.45, drainU);
      puddleExpand = lerp(0.75, 0.42, drainU);
      activePivot.rotation.y = lerp(0.05, 0.0, pushU);
    }

    puddleCollar.update(puddleExpand, t, pal.puddleHex);

    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(scene, camera);

    // 2. Composite crisp WebGL flask + subtle glossy vertical bounce sheen beneath base in Shots 4–6
    if (t >= 4.333) {
      ctx.save();
      const reflAlpha = t < 5.833 ? 0.22 : 0.14;
      const reflScaleY = 0.42;
      const pivotY = t < 5.833 ? outH * 0.67 : outH * 0.725;
      ctx.translate(0, pivotY * (1 + reflScaleY));
      ctx.scale(1, -reflScaleY);
      ctx.globalAlpha = reflAlpha;
      ctx.filter = 'blur(4px)';
      ctx.drawImage(glCanvas, 0, 0, outW, outH);
      ctx.restore();
    }

    ctx.drawImage(glCanvas, 0, 0, outW, outH);
  };

  return {
    renderCompositeFrame,
    resizeWebGL,
    setLogoImage,
    setHeroFinish,
    dispose: () => {
      rigA.dispose();
      rigB.dispose();
      puddleCollar.dispose();
      textures.dispose();
      envRT.dispose();
      renderer.dispose();
    },
  };
}
