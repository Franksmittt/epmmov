import * as THREE from 'three';

export type NaturalSceneId =
  | 'product-white'
  | 'product-dark'
  | 'morning-window'
  | 'golden-daylight';

export interface NaturalSceneSpec {
  id: NaturalSceneId;
  label: string;
  isLightUi: boolean;
  bgHex: string;
  exposure: number;
  envIntensity: number;
  keyColor: string;
  keyIntensity: number;
  keyPos: [number, number, number];
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  rimColor: string;
  rimIntensity: number;
  rimPos: [number, number, number];
  fillColor: string;
  fillIntensity: number;
  fillPos: [number, number, number];
  underLightIntensity: number;
  softboxEnabled: boolean;
}

/**
 * Floor-free lighting & HDRI reflection presets calibrated for isolated 3D video compositing.
 * Default `product-white` matches the real Matte Black product photograph (`image_107bd29b.png`):
 * deep velvety jet-black shadow side + broad silky right-of-center specular column + clean underside visibility!
 */
export const NATURAL_SCENES: NaturalSceneSpec[] = [
  {
    id: 'product-white',
    label: 'Product White',
    isLightUi: true,
    bgHex: '#ffffff',
    exposure: 1.0,
    envIntensity: 0.62,
    keyColor: '#fffcf7',
    keyIntensity: 2.35,
    keyPos: [4.2, 6.2, 5.4],
    hemiSky: '#dfe6f0',
    hemiGround: '#1a1c20',
    hemiIntensity: 0.34,
    rimColor: '#e4ecfa',
    rimIntensity: 0.55,
    rimPos: [-5.8, 5.0, -4.6],
    fillColor: '#ffffff',
    fillIntensity: 0.16,
    fillPos: [-3.2, 2.2, 6.8],
    underLightIntensity: 0.65,
    softboxEnabled: true,
  },
  {
    id: 'product-dark',
    label: 'Obsidian Dark',
    isLightUi: false,
    bgHex: '#0a0b0e',
    exposure: 1.04,
    envIntensity: 0.68,
    keyColor: '#fffaf2',
    keyIntensity: 2.55,
    keyPos: [4.4, 6.4, 5.2],
    hemiSky: '#d4e0f4',
    hemiGround: '#16181e',
    hemiIntensity: 0.32,
    rimColor: '#dce8ff',
    rimIntensity: 0.95,
    rimPos: [-5.6, 5.2, -4.8],
    fillColor: '#f4f7ff',
    fillIntensity: 0.18,
    fillPos: [-3.0, 2.4, 6.5],
    underLightIntensity: 0.72,
    softboxEnabled: true,
  },
  {
    id: 'morning-window',
    label: 'Window Light',
    isLightUi: true,
    bgHex: '#f1eee9',
    exposure: 1.02,
    envIntensity: 0.78,
    keyColor: '#ffefd9',
    keyIntensity: 2.55,
    keyPos: [6.2, 6.6, 4.4],
    hemiSky: '#c6daf2',
    hemiGround: '#3e3328',
    hemiIntensity: 0.44,
    rimColor: '#d9e7fa',
    rimIntensity: 0.36,
    rimPos: [-6.4, 4.4, -5.0],
    fillColor: '#e6edf7',
    fillIntensity: 0.18,
    fillPos: [-5.0, 2.8, 5.2],
    underLightIntensity: 0.55,
    softboxEnabled: false,
  },
  {
    id: 'golden-daylight',
    label: 'Golden Sun',
    isLightUi: true,
    bgHex: '#e6ebf0',
    exposure: 1.04,
    envIntensity: 0.85,
    keyColor: '#ffd9a8',
    keyIntensity: 2.95,
    keyPos: [7.8, 5.0, 4.2],
    hemiSky: '#8bb8e8',
    hemiGround: '#4a3f34',
    hemiIntensity: 0.52,
    rimColor: '#9fc5ef',
    rimIntensity: 0.32,
    rimPos: [-7.0, 5.2, -4.5],
    fillColor: '#b7d0ec',
    fillIntensity: 0.18,
    fillPos: [-5.0, 3.4, 5.0],
    underLightIntensity: 0.58,
    softboxEnabled: false,
  },
];

/**
 * Builds custom negative-fill HDRI-style PMREM environments tailored for deep matte black & satin coated flasks:
 * - `product-white` / `product-dark`: Authentic photographic softbox-plus-black-flags rig (deep black negative-fill flags on left & far right, ONE tall diffused vertical scrim right-of-center + soft underside bounce so matte black stays rich deep black with a silky pearlescent highlight column just like `image_107bd29b.png`!)
 * - `morning-window` / `golden-daylight`: Natural real-world architectural window & outdoor golden sky domes!
 */
function buildProceduralEnv(
  pmrem: THREE.PMREMGenerator,
  sceneId: NaturalSceneId
): THREE.WebGLRenderTarget {
  const envScene = new THREE.Scene();
  const tempGeos: THREE.BufferGeometry[] = [];
  const tempMats: THREE.Material[] = [];

  const addPanel = (
    w: number,
    h: number,
    pos: [number, number, number],
    look: [number, number, number],
    colorHex: string,
    intensity: number
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const col = new THREE.Color(colorHex).multiplyScalar(intensity);
    const mat = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.lookAt(...look);
    envScene.add(mesh);
    tempGeos.push(geo);
    tempMats.push(mat);
  };

  if (sceneId === 'product-white' || sceneId === 'product-dark') {
    // Authentic dark negative-fill studio dome (black flags all around so Matte Black NEVER washes out grey!)
    envScene.background = new THREE.Color('#090a0d');

    // Tall, broad right-of-center diffused vertical scrim (reproduces the exact smooth silky vertical sheen column in image_107bd29b.png!)
    addPanel(3.8, 12.0, [5.8, 3.2, 7.6], [0, 2.8, 0], '#ffffff', 3.2);
    // Soft upper-front overhead kicker catching the lid brow, flutes, and shoulder top curve
    addPanel(6.5, 4.2, [1.8, 9.6, 5.2], [0, 3.2, 0], '#f5f8ff', 2.1);
    // Subtle narrow far-left rim kicker separating the handle & left shoulder silhouette
    addPanel(1.6, 10.5, [-9.2, 3.6, -2.5], [0, 3.0, 0], '#e2ecff', 1.55);
    // Soft underside fill card below the bottle so inspecting the recessed bottom base & laser etching is crisp & readable
    addPanel(12.0, 12.0, [0, -7.5, 1.5], [0, 0, 0], '#b8c0cc', 0.95);
    // Subtle front-right logo grazing fill
    addPanel(4.0, 4.5, [2.2, 0.8, 9.5], [0, 0.8, 0], '#eef2f8', 0.85);
  } else if (sceneId === 'morning-window') {
    envScene.background = new THREE.Color('#181614');

    addPanel(24, 24, [0, -7, 0], [0, 0, 0], '#6f5c4a', 0.62);
    addPanel(24, 24, [0, 10, 0], [0, 0, 0], '#cfc7bb', 0.72);
    addPanel(5.4, 9.2, [9.2, 3.6, 5.4], [0, 2, 0], '#fff3df', 4.4);
    addPanel(5.8, 0.42, [8.9, 3.8, 5.2], [0, 2, 0], '#2c2621', 0.28);
    addPanel(0.36, 9.4, [8.9, 3.6, 5.2], [0, 2, 0], '#2c2621', 0.28);
    addPanel(5.0, 3.2, [9.0, 6.8, 5.2], [0, 2, 0], '#c2dbf7', 3.0);
    addPanel(16, 11, [0, 3, -11], [0, 3, 0], '#9e958a', 0.58);
    addPanel(14, 12, [-10, 3, -1], [0, 3, 0], '#141210', 0.30);
  } else {
    envScene.background = new THREE.Color('#42668f');

    addPanel(28, 28, [0, -6, 0], [0, 0, 0], '#5a4e40', 0.72);
    addPanel(28, 28, [0, 12, 0], [0, 0, 0], '#6ea3df', 1.65);
    addPanel(26, 6.5, [12, 1.5, 0], [0, 1.5, 0], '#f4cfa0', 1.55);
    addPanel(26, 6.5, [-12, 1.5, 0], [0, 1.5, 0], '#6b87a8', 0.85);
    const sunGeo = new THREE.CircleGeometry(1.75, 24);
    const sunMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ffdfb0').multiplyScalar(10.0),
      side: THREE.DoubleSide,
    });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.position.set(11.0, 6.2, 5.2);
    sunMesh.lookAt(0, 2, 0);
    envScene.add(sunMesh);
    tempGeos.push(sunGeo);
    tempMats.push(sunMat);
  }

  const rt = pmrem.fromScene(envScene, 0.04);
  for (const g of tempGeos) g.dispose();
  for (const m of tempMats) m.dispose();
  return rt;
}

export interface NaturalSceneAssets {
  envMaps: Record<NaturalSceneId, THREE.WebGLRenderTarget>;
  dispose: () => void;
}

export function createNaturalSceneAssets(renderer: THREE.WebGLRenderer): NaturalSceneAssets {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMaps: Record<NaturalSceneId, THREE.WebGLRenderTarget> = {
    'product-white': buildProceduralEnv(pmrem, 'product-white'),
    'product-dark': buildProceduralEnv(pmrem, 'product-dark'),
    'morning-window': buildProceduralEnv(pmrem, 'morning-window'),
    'golden-daylight': buildProceduralEnv(pmrem, 'golden-daylight'),
  };
  pmrem.dispose();

  return {
    envMaps,
    dispose: () => {
      Object.values(envMaps).forEach((rt) => rt.dispose());
    },
  };
}
