import * as THREE from 'three';
import {
  createLizzardBottle,
  LIZZARD_FINISHES,
  LizzardBottleRig,
  LizzardFinishId,
  LizzardFinishSpec,
} from './lizzardBottleGeometry';
import { createLizzardTextures, LizzardTextureBundle } from './lizzardTextures';
import { LIZZARD_FILM_DURATION } from '../../audio/lizzardCommercialAudio';

export interface CommercialActMeta {
  id: number;
  title: string;
  subtitle: string;
  startSec: number;
  endSec: number;
  cameraNote: string;
}

export const LIZZARD_COMMERCIAL_ACTS: CommercialActMeta[] = [
  {
    id: 1,
    title: 'Silhouette Edge Sweep',
    subtitle: 'Pitch-black negative fill · razor rim graze',
    startSec: 0.0,
    endSec: 2.65,
    cameraNote: 'Locked 9:16 hero silhouette + sweeping silver edge light',
  },
  {
    id: 2,
    title: 'Lid Separation Drop',
    subtitle: '808 drop · wide lid unscrews to reveal 18/8 neck',
    startSec: 2.65,
    endSec: 5.1,
    cameraNote: 'Slow push-in + mechanical lid lift & stainless thread glint',
  },
  {
    id: 3,
    title: 'Worm’s-Eye Hero Glide',
    subtitle: 'Extreme low-angle foreshortening across 3D shield',
    startSec: 5.1,
    endSec: 7.88,
    cameraNote: '44° wide low crane pull past curved embossed Lizzard crest',
  },
  {
    id: 4,
    title: 'Hinged Chug Lid Macro',
    subtitle: 'Tethered 6-flute spout flip + dual-window handle',
    startSec: 7.88,
    endSec: 11.12,
    cameraNote: 'Close macro orbit with split minimalist feature typography',
  },
  {
    id: 5,
    title: 'Sculpted Base Reveal',
    subtitle: 'Seamless stepped foot ring · clean blank base',
    startSec: 11.12,
    endSec: 14.0,
    cameraNote: 'Dramatic underside tilt across smooth satin base contour',
  },
  {
    id: 6,
    title: '5-Finish V-Lineup',
    subtitle: 'Real Lizzard solids & ombres · 5-bottle 3D fanout',
    startSec: 14.0,
    endSec: 18.24,
    cameraNote: 'Pullback reveal into symmetric 5-bottle colorway formation',
  },
  {
    id: 7,
    title: 'Minimalist Brand Endcard',
    subtitle: 'Pure black · Lizzard shield & tracked wordmark',
    startSec: 18.24,
    endSec: LIZZARD_FILM_DURATION,
    cameraNote: 'Clean graphic blackout · kinetic crest + signature chime',
  },
];

export function getActForTime(t: number): CommercialActMeta {
  const clamped = Math.max(0, Math.min(LIZZARD_FILM_DURATION - 0.001, t));
  for (let i = LIZZARD_COMMERCIAL_ACTS.length - 1; i >= 0; i--) {
    if (clamped >= LIZZARD_COMMERCIAL_ACTS[i].startSec) {
      return LIZZARD_COMMERCIAL_ACTS[i];
    }
  }
  return LIZZARD_COMMERCIAL_ACTS[0];
}

// --- Smooth Easing Helpers ---
function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}
function easeOutCubic(t: number): number {
  const u = clamp01(t);
  return 1 - Math.pow(1 - u, 3);
}
function easeInOutCubic(t: number): number {
  const u = clamp01(t);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}
function easeOutQuart(t: number): number {
  const u = clamp01(t);
  return 1 - Math.pow(1 - u, 4);
}
function seg(t: number, t0: number, t1: number): number {
  return clamp01((t - t0) / Math.max(0.0001, t1 - t0));
}

/**
 * Builds a dedicated obsidian dark-luxury PMREM environment with razor-sharp vertical
 * white/silver studio softbox strips and deep black negative fill so Matte Black flasks
 * stay jet-black with crisp liquid-metal vertical specular columns (floor-free!).
 */
function buildObsidianCommercialEnv(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#020305');

  const tempGeos: THREE.BufferGeometry[] = [];
  const tempMats: THREE.Material[] = [];

  const addStrip = (
    w: number,
    h: number,
    pos: [number, number, number],
    look: [number, number, number],
    colorHex: string,
    intensity: number
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorHex).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    m.lookAt(...look);
    envScene.add(m);
    tempGeos.push(geo);
    tempMats.push(mat);
  };

  // Tall right-front hero specular ribbon (signature vertical glossy sheen down every bottle)
  addStrip(2.2, 16.0, [6.2, 3.0, 7.2], [0, 3.0, 0], '#f2f6ff', 3.4);
  // Crisp narrow left-back rim ribbon separating silhouette & hinged handle from obsidian black
  addStrip(1.3, 16.0, [-8.4, 3.2, -3.2], [0, 3.0, 0], '#dbe8ff', 2.8);
  // Secondary right-back razor edge kicker
  addStrip(1.1, 15.0, [8.6, 3.4, -3.8], [0, 3.0, 0], '#e0ecff', 2.2);
  // Overhead soft brow panel for fluted chug cap & shoulder crown
  addStrip(5.6, 3.4, [0.5, 11.0, 3.6], [0, 3.2, 0], '#ffffff', 2.2);
  // Subtle front-low logo grazing card (subtle enough to keep matte black deeply saturated)
  addStrip(3.2, 3.2, [1.8, 0.8, 10.5], [0, 0.8, 0], '#dce4f2', 0.95);
  // Clean subtle underside fill card so recessed base & laser etching gleam clearly in Act 5
  addStrip(9.0, 9.0, [0, -9.0, 2.5], [0, 0, 0], '#b8c4d8', 0.9);

  const rt = pmrem.fromScene(envScene, 0.032);
  pmrem.dispose();
  for (const g of tempGeos) g.dispose();
  for (const m of tempMats) m.dispose();
  return rt;
}

/**
 * Extracts a crisp pure-white silhouette canvas of the Lizzard shield logo from the
 * uploaded brand logo image (`/assets/aistudio/image_51d315a6.png`) for the Act 7 endcard.
 */
function buildWhiteShieldCanvas(img: HTMLImageElement): HTMLCanvasElement {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  ctx.clearRect(0, 0, size, size);
  const scale = Math.min((size - 16) / img.width, (size - 16) / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.drawImage(img, (size - dw) * 0.5, (size - dh) * 0.5, dw, dh);

  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const a = d[i + 3];
    // Original logo has olive-grey shield (#6b7365) on white background (#ffffff)
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    // Map dark olive shield pixels -> crisp opaque white, white cutout/bg -> transparent
    const shieldAlpha = clamp01((228 - luma) / 72) * (a / 255);
    d[i] = 246;
    d[i + 1] = 248;
    d[i + 2] = 252;
    d[i + 3] = Math.round(shieldAlpha * 255);
  }
  ctx.putImageData(imgData, 0, 0);
  return c;
}

export interface LizzardCommercialDirector {
  setHeroFinish: (finishId: LizzardFinishId) => void;
  setLogoImage: (img: HTMLImageElement) => void;
  resizeWebGL: (width: number, height: number, maxPixelRatio?: number) => void;
  renderCompositeFrame: (
    ctx: CanvasRenderingContext2D,
    outW: number,
    outH: number,
    timeSec: number
  ) => void;
  dispose: () => void;
}

function getFinishById(id: LizzardFinishId): LizzardFinishSpec {
  return LIZZARD_FINISHES.find((f) => f.id === id) ?? LIZZARD_FINISHES[0];
}

/**
 * Self-contained 9:16 3D Lizzard CGI Commercial Director.
 * Renders transparent-alpha WebGL frames with AgXToneMapping + obsidian negative-fill lighting
 * and composites them cleanly with depth-occluded & foreground minimalist typography onto any
 * target 2D canvas (both real-time studio preview and deterministic 1080×1920 60fps MP4 export!).
 */
export function createLizzardCommercialDirector(
  initialWidth: number,
  initialHeight: number,
  initialHeroFinishId: LizzardFinishId = 'matte-black'
): LizzardCommercialDirector {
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
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = false; // floor-free dark commercial relies on specular & directional sculpting

  const scene = new THREE.Scene();
  scene.background = null; // transparent so 2D canvas draws radial obsidian glow + occluded text behind bottles!

  const envRT = buildObsidianCommercialEnv(renderer);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.8;

  const camera = new THREE.PerspectiveCamera(32, initialWidth / initialHeight, 0.1, 100);
  camera.position.set(0, 3.05, 16.5);
  camera.lookAt(0, 3.0, 0);

  // --- Shared Texture Bundle across all 5 bottles (light GPU footprint!) ---
  const maxAniso = isSoftwareGl ? 2 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const textures: LizzardTextureBundle = createLizzardTextures(maxAniso);

  // --- 5 Real 3D Lizzard Bottles (Hero Center + 4 V-Formation Colorway Flanks) ---
  let heroFinishId: LizzardFinishId = initialHeroFinishId;
  const heroRig = createLizzardBottle(textures, getFinishById(heroFinishId));

  // Pivot container around bottle base origin (0,0,0) so Act 5 underside tilt pivots cleanly!
  const heroPivot = new THREE.Group();
  heroPivot.name = 'HeroBottlePivot';
  heroPivot.add(heroRig.root);
  scene.add(heroPivot);

  const flankSpecs: LizzardFinishId[] = [
    'ocean-blue',     // inner left
    'pastel-ombre',   // inner right
    'olive-green',    // outer left
    'charcoal-ombre', // outer right
  ];
  const flankRigs: LizzardBottleRig[] = flankSpecs.map((fid) => {
    const rig = createLizzardBottle(textures, getFinishById(fid));
    rig.root.visible = false;
    scene.add(rig.root);
    return rig;
  });

  // --- Cinematic Dark Studio Lighting Rig ---
  const hemiLight = new THREE.HemisphereLight('#d6e2f5', '#0a0c10', 0.22);
  scene.add(hemiLight);

  // Primary sculpted key softbox light (sweeps dynamically across acts)
  const keyLight = new THREE.DirectionalLight('#ffffff', 2.4);
  keyLight.position.set(4.5, 6.2, 5.5);
  scene.add(keyLight);

  // Razor-sharp sweeping rim light (drives Act 1 pitch-black silhouette reveals & Act 3–6 edges)
  const rimLightLeft = new THREE.DirectionalLight('#dbe9ff', 2.2);
  rimLightLeft.position.set(-7.5, 4.5, -3.5);
  scene.add(rimLightLeft);

  const rimLightRight = new THREE.DirectionalLight('#eef4ff', 1.6);
  rimLightRight.position.set(7.5, 4.2, -3.2);
  scene.add(rimLightRight);

  // Dedicated macro raking light (carves 3D embossed shield, stainless threads & underside laser etching!)
  const macroRakingLight = new THREE.DirectionalLight('#fffbf5', 1.4);
  macroRakingLight.position.set(2.4, 2.2, 5.8);
  scene.add(macroRakingLight);

  // Subtle metallic fill for lid collar & threads
  const fillLight = new THREE.DirectionalLight('#c6d6ee', 0.35);
  fillLight.position.set(-3.5, 2.5, 7.0);
  scene.add(fillLight);

  let whiteShieldCanvas: HTMLCanvasElement | null = null;
  let currentHeroAppliedId: LizzardFinishId = heroFinishId;

  const syncFlankFinishes = () => {
    // Ensure the 4 flank bottles never duplicate the active hero finish!
    const candidates: LizzardFinishId[] = [
      'ocean-blue',
      'pastel-ombre',
      'olive-green',
      'charcoal-ombre',
      'hot-pink',
      'matte-black',
    ];
    const pool = candidates.filter((id) => id !== heroFinishId);

    flankRigs.forEach((rig, idx) => {
      rig.applyFinish(getFinishById(pool[idx]));
    });
  };
  syncFlankFinishes();

  const setHeroFinish = (finishId: LizzardFinishId) => {
    heroFinishId = finishId;
    currentHeroAppliedId = finishId;
    heroRig.applyFinish(getFinishById(finishId));
    syncFlankFinishes();
  };

  const setLogoImage = (img: HTMLImageElement) => {
    heroRig.setEmbossedLogoFromImage(img, maxAniso);
    flankRigs.forEach((rig) => rig.setEmbossedLogoFromImage(img, maxAniso));
    whiteShieldCanvas = buildWhiteShieldCanvas(img);
  };

  const resizeWebGL = (width: number, height: number, maxPixelRatio?: number) => {
    const dpr = maxPixelRatio ?? Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const applyHeroTempFinish = (fid: LizzardFinishId) => {
    if (currentHeroAppliedId !== fid) {
      currentHeroAppliedId = fid;
      heroRig.applyFinish(getFinishById(fid));
    }
  };

  // --- Deterministic 3D Choreography Evaluator (0.00s -> 22.20s) ---
  const evaluate3DScene = (t: number) => {
    // Reset default states cleanly so random scrubbing is 100% deterministic
    heroPivot.visible = true;
    heroPivot.position.set(0, 0, 0);
    heroPivot.rotation.set(0, 0, 0);
    heroRig.root.position.set(0, 0, 0);
    heroRig.root.rotation.set(0, 0, 0);
    heroRig.setLidUnscrewFactor(0);
    heroRig.setSpoutOpenFactor(0);
    heroRig.setHandleAngleDeg(4);

    for (const r of flankRigs) {
      r.root.visible = false;
      r.setLidUnscrewFactor(0);
      r.setSpoutOpenFactor(0);
    }

    // Default hero finish (except during Act 6 color-flash pulse)
    if (t < 14.65 || t >= 15.35) {
      applyHeroTempFinish(heroFinishId);
    }

    if (t < 2.65) {
      // ================================================================
      // ACT 1 (0.00s – 2.65s): Pitch-Black Silhouette Edge-Sweep Reveal
      // ================================================================
      const u = seg(t, 0.0, 2.65);
      camera.fov = 31;
      camera.updateProjectionMatrix();
      camera.position.set(0, 3.04, lerp(16.8, 15.8, easeInOutCubic(u)));
      camera.lookAt(0, 3.02, 0);

      // Slow dignified silhouette presence
      heroPivot.rotation.y = lerp(-0.18, 0.06, u);

      // Pitch black ambient — ONLY grazing rim lights sweep the contour!
      scene.environmentIntensity = lerp(0.035, 0.065, Math.sin(u * Math.PI));
      hemiLight.intensity = 0.02;
      fillLight.intensity = 0.0;
      keyLight.intensity = 0.0;

      // Pulse 1 (0.0–1.18s): Razor rim glides down left profile (handle + shoulder + cylinder edge)
      const p1 = Math.sin(seg(t, 0.06, 1.18) * Math.PI);
      // Pulse 2 (1.18–2.18s): Razor rim glides across right profile + embossed logo edge
      const p2 = Math.sin(seg(t, 1.14, 2.18) * Math.PI);
      // Suspense blackout breath (2.18–2.65s) right before the 2.68s beat drop!
      const preDropDim = 1 - smoothstep(2.12, 2.48, t) * 0.92;

      rimLightLeft.intensity = (0.35 + p1 * 5.2) * preDropDim;
      rimLightLeft.position.set(-9.5, lerp(6.8, 1.6, seg(t, 0.06, 1.18)), lerp(-4.5, -1.6, p1));

      rimLightRight.intensity = (0.15 + p2 * 5.4) * preDropDim;
      rimLightRight.position.set(9.2, lerp(1.5, 6.4, seg(t, 1.14, 2.18)), lerp(-3.8, -1.2, p2));

      // Delicate graze across 3D shield crest during pulse 2
      macroRakingLight.intensity = p2 * 1.45 * preDropDim;
      macroRakingLight.position.set(lerp(5.2, 1.6, seg(t, 1.14, 2.18)), 1.0, 2.8);
      renderer.toneMappingExposure = 1.02;
    } else if (t < 5.1) {
      // ================================================================
      // ACT 2 (2.65s – 5.10s): Beat Drop + Mechanical Wide Lid Unscrew
      // ================================================================
      const u = seg(t, 2.65, 5.1);
      const dropFlash = smoothstep(2.65, 2.84, t);
      const lidOpen = easeOutQuart(seg(t, 2.72, 4.32));
      const hover = Math.sin(seg(t, 4.1, 5.1) * Math.PI * 1.5) * 0.03 * smoothstep(4.0, 4.4, t);

      camera.fov = lerp(31.5, 29.5, easeInOutCubic(u));
      camera.updateProjectionMatrix();
      camera.position.set(
        lerp(0.0, 0.25, easeInOutCubic(u)),
        lerp(3.15, 3.62, easeInOutCubic(u)),
        lerp(16.2, 15.2, easeInOutCubic(u))
      );
      camera.lookAt(0, lerp(3.12, 3.52, easeInOutCubic(u)), 0);

      heroPivot.rotation.y = lerp(-0.14, 0.28, easeInOutCubic(u));
      heroRig.setLidUnscrewFactor(clamp01(lidOpen + hover));
      heroRig.setHandleAngleDeg(lerp(4, 16, lidOpen));

      // Crisp obsidian studio illumination blooms right on the 2.68s beat drop
      scene.environmentIntensity = lerp(0.15, 0.88, dropFlash);
      hemiLight.intensity = 0.22 * dropFlash;
      keyLight.intensity = 2.6 * dropFlash;
      keyLight.position.set(lerp(5.2, 3.4, u), 6.4, 5.6);

      rimLightLeft.intensity = 2.4 * dropFlash;
      rimLightLeft.position.set(-7.6, 5.0, -3.4);

      rimLightRight.intensity = 1.8 * dropFlash;
      rimLightRight.position.set(7.4, 4.8, -3.0);

      // Gleaming specular kicker focused right onto the exposed stainless threaded neck!
      macroRakingLight.intensity = (0.9 + lidOpen * 2.1) * dropFlash;
      macroRakingLight.position.set(lerp(-2.5, 3.2, u), 5.6, 4.8);
      fillLight.intensity = 0.24 * dropFlash;
      renderer.toneMappingExposure = 1.08;
    } else if (t < 7.88) {
      // ================================================================
      // ACT 3 (5.10s – 7.88s): Extreme Worm's-Eye Monumental Hero Glide
      // ================================================================
      const u = seg(t, 5.1, 7.88);
      const easeU = easeInOutCubic(u);

      // Wide 44° perspective for dramatic architectural foreshortening calibrated for 9:16 portrait!
      camera.fov = lerp(45, 42, easeU);
      camera.updateProjectionMatrix();

      // Looking steeply UP the sleek front wall past the 3D embossed Lizzard shield crest!
      camera.position.set(
        lerp(0.22, -0.18, easeU),
        lerp(-0.45, -1.35, easeU),
        lerp(5.9, 7.45, easeU)
      );
      camera.lookAt(0, lerp(3.05, 2.25, easeU), lerp(0.15, 0.05, easeU));

      heroPivot.rotation.y = lerp(-0.08, 0.12, easeU);
      heroRig.setHandleAngleDeg(8);

      scene.environmentIntensity = 0.92;
      hemiLight.intensity = 0.22;

      // Liquid metallic softbox sweep gliding laterally across the curved front cylinder & 3D logo!
      keyLight.intensity = 2.95;
      keyLight.position.set(lerp(-4.6, 5.4, easeU), lerp(4.8, 3.2, easeU), 5.2);

      // Symmetrical dark-luxury edge rims carving both curved flanks
      rimLightLeft.intensity = 2.9;
      rimLightLeft.position.set(-7.2, 3.6, -2.0);
      rimLightRight.intensity = 2.9;
      rimLightRight.position.set(7.2, 3.6, -2.0);

      // Low grazing light carving crisp relief bevels on the 3D embossed Lizzard shield!
      macroRakingLight.intensity = 1.95;
      macroRakingLight.position.set(lerp(3.8, -2.8, easeU), 0.9, 3.6);
      fillLight.intensity = 0.16;
      renderer.toneMappingExposure = 1.08;
    } else if (t < 11.12) {
      // ================================================================
      // ACT 4 (7.88s – 11.12s): Macro Showcase #1 — Hinged Chug Lid
      // ================================================================
      const u = seg(t, 7.88, 11.12);
      const orbitU = easeInOutCubic(u);

      // Spout unscrews & flips cleanly open on the 8.58s beat!
      const spoutOpen = easeOutCubic(seg(t, 8.48, 9.85));
      // Carry handle articulates gracefully showing the dual-window ergonomic hinge
      const handleSwing =
        4 +
        52 * easeInOutCubic(seg(t, 8.15, 9.55)) -
        30 * easeInOutCubic(seg(t, 9.75, 10.95));

      heroRig.setSpoutOpenFactor(spoutOpen * 0.92);
      heroRig.setHandleAngleDeg(handleSwing);

      camera.fov = 28;
      camera.updateProjectionMatrix();

      // Sleek dark macro orbit around the 3-part hinged chug lid (`y = 5.42`), framed cleanly for 9:16!
      const camAngle = lerp(0.54, -0.62, orbitU);
      const camRadius = lerp(10.2, 11.1, orbitU);
      const camY = lerp(7.9, 6.85, orbitU);
      camera.position.set(
        Math.sin(camAngle) * camRadius,
        camY,
        Math.cos(camAngle) * camRadius
      );
      camera.lookAt(-0.12, 5.42, 0.0);

      scene.environmentIntensity = 0.85;
      hemiLight.intensity = 0.20;

      keyLight.intensity = 2.55;
      keyLight.position.set(lerp(5.0, -4.2, orbitU), 8.2, 4.8);

      rimLightLeft.intensity = 2.6;
      rimLightLeft.position.set(-6.5, 6.2, -3.5);
      rimLightRight.intensity = 2.4;
      rimLightRight.position.set(6.5, 6.4, -3.5);

      // Crisp grazing highlight across the embossed `LIZZARD ≡` grip collar & stainless hinge pin
      macroRakingLight.intensity = 1.65;
      macroRakingLight.position.set(lerp(-2.5, 3.6, orbitU), 5.5, 5.2);
      fillLight.intensity = 0.18;
      renderer.toneMappingExposure = 1.07;
    } else if (t < 14.0) {
      // ================================================================
      // ACT 5 (11.12s – 14.00s): Macro Showcase #2 — Recessed Underside Base
      // ================================================================
      const u = seg(t, 11.12, 14.0);
      // Tilt from dramatic 3/4 underside angle (Frame 12) into crisp face-on medallion view (Frame 13)!
      const tiltProgress = easeInOutCubic(seg(t, 11.12, 13.15));

      // Flip bottle upside-down (local -Y underside points +Y, body descends cleanly downward -Y),
      // then pitch forward toward +Z camera so underside base crowns the top of the cylinder!
      heroPivot.rotation.set(
        lerp(0.84, 1.48, tiltProgress), // +48° -> +85° facing camera cleanly!
        0,
        Math.PI
      );
      // Slow axial spin of the bottle itself so the circular laser-etched text glides beneath raking light!
      heroRig.root.rotation.y = lerp(-0.55, 0.45, easeInOutCubic(u));

      // Position pivot so base sits cleanly framed in 9:16 with sleek black cylinder descending below
      heroPivot.position.set(0, lerp(0.32, 0.08, tiltProgress), 0);

      camera.fov = 30;
      camera.updateProjectionMatrix();
      camera.position.set(0, lerp(0.52, 0.08, tiltProgress), lerp(9.35, 8.25, tiltProgress));
      camera.lookAt(0, lerp(-0.18, 0.0, tiltProgress), 0);

      scene.environmentIntensity = 0.92;
      hemiLight.intensity = 0.24;

      // Sweeping raking studio light carving the stepped recessed well, vacuum weld cap, and laser etching!
      keyLight.intensity = 2.65;
      keyLight.position.set(lerp(-3.8, 4.4, easeInOutCubic(u)), 4.6, 4.4);

      rimLightLeft.intensity = 2.8;
      rimLightLeft.position.set(-5.8, 3.5, 0.6);
      rimLightRight.intensity = 2.8;
      rimLightRight.position.set(5.8, 3.5, 0.6);

      // Precision grazing fill right across the etched base disc
      macroRakingLight.intensity = 1.9;
      macroRakingLight.position.set(lerp(2.8, -2.4, u), -1.8, 4.8);
      fillLight.intensity = 0.26;
      renderer.toneMappingExposure = 1.1;
    } else if (t < 18.24) {
      // ================================================================
      // ACT 6 (14.00s – 18.24s): "7 finishes" + 5-Bottle V-Lineup Fanout
      // ================================================================
      const u = seg(t, 14.0, 18.24);
      const fanRaw = seg(t, 15.36, 16.58);
      const fan = easeOutQuart(fanRaw);
      const settleBreath = seg(t, 16.4, 18.24);

      // Quick beat-synced colorway shimmer pulse through real Lizzard finishes before 5-bottle fanout!
      if (t >= 14.68 && t < 14.92) {
        applyHeroTempFinish('olive-green');
      } else if (t >= 14.92 && t < 15.14) {
        applyHeroTempFinish('ocean-blue');
      } else if (t >= 15.14 && t < 15.35) {
        applyHeroTempFinish('pastel-ombre');
      } else {
        applyHeroTempFinish(heroFinishId);
      }

      // Camera pulls smoothly back from single hero silhouette into wide 5-bottle V-wedge framing (fits 9:16!)
      camera.fov = 34;
      camera.updateProjectionMatrix();
      const camZ = lerp(17.2, 23.6, fan) - settleBreath * 0.9;
      camera.position.set(0, 3.06, camZ);
      camera.lookAt(0, 3.02, 0);

      // Hero Center Bottle sits cleanly forward at apex of the V-formation
      heroPivot.position.set(0, 0, lerp(0, 0.72, fan));
      heroPivot.rotation.y = lerp(-0.18, 0.06, easeInOutCubic(u));
      heroRig.setHandleAngleDeg(4);

      // 4 Flank Colorway Bottles emerge smoothly from behind the hero into symmetrical 3D V-formation!
      const targets: Array<{ x: number; z: number; yaw: number; handleDeg: number }> = [
        { x: -1.36, z: 0.14, yaw: 0.22, handleDeg: 8 },   // Inner Left
        { x: 1.36, z: 0.14, yaw: -0.22, handleDeg: 10 },  // Inner Right
        { x: -2.62, z: -0.48, yaw: 0.34, handleDeg: 14 }, // Outer Left
        { x: 2.62, z: -0.48, yaw: -0.34, handleDeg: 12 }, // Outer Right
      ];

      const showFlanks = t >= 15.32;
      flankRigs.forEach((rig, idx) => {
        rig.root.visible = showFlanks;
        if (!showFlanks) return;
        // Slight outer stagger so inner pair emerges a hair before outer pair (silky domino fanout!)
        const staggerDelay = idx >= 2 ? 0.12 : 0.0;
        const localFan = easeOutQuart(seg(t, 15.36 + staggerDelay, 16.55 + staggerDelay));
        const tgt = targets[idx];
        rig.root.position.set(
          tgt.x * localFan,
          0,
          lerp(-0.15, tgt.z, localFan)
        );
        rig.root.rotation.y = tgt.yaw * localFan + settleBreath * (idx % 2 === 0 ? 0.06 : -0.06);
        rig.setHandleAngleDeg(tgt.handleDeg);
      });

      const introBright = smoothstep(14.0, 14.55, t);
      scene.environmentIntensity = lerp(0.28, 0.96, Math.max(introBright * 0.65, fan));
      hemiLight.intensity = 0.28 * introBright;

      // Iconic sweeping vertical studio highlight rolling smoothly across all 5 colorway bottles!
      const sweepX = lerp(-10.5, 11.5, easeInOutCubic(seg(t, 15.4, 18.1)));
      keyLight.intensity = 2.75 * introBright;
      keyLight.position.set(fan > 0.05 ? sweepX : 4.2, 6.2, 6.8);

      rimLightLeft.intensity = 2.4 * introBright;
      rimLightLeft.position.set(-10.0, 4.8, -3.5);
      rimLightRight.intensity = 2.4 * introBright;
      rimLightRight.position.set(10.0, 4.8, -3.5);

      macroRakingLight.intensity = 0.9 * fan;
      macroRakingLight.position.set(0, 1.5, 10.0);
      fillLight.intensity = 0.28 * introBright;
      renderer.toneMappingExposure = 1.09;
    } else {
      // ================================================================
      // ACT 7 (18.24s – 22.20s): Pure Black Minimalist Kinetic Endcard
      // ================================================================
      heroPivot.visible = false;
    }
  };

  // --- Helper: Draw crisp tracked minimalist luxury typography ---
  const drawTrackedText = (
    ctx: CanvasRenderingContext2D,
    text: string,
    centerX: number,
    centerY: number,
    letterSpacingPx: number
  ) => {
    const chars = Array.from(text);
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const totalW =
      widths.reduce((acc, w) => acc + w, 0) + Math.max(0, chars.length - 1) * letterSpacingPx;
    let curX = centerX - totalW * 0.5;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], curX, centerY);
      curX += widths[i] + letterSpacingPx;
    }
  };

  // --- Composite Renderer: Backdrop -> Depth-Occluded Text -> 3D WebGL -> Foreground Text / Endcard ---
  const renderCompositeFrame = (
    ctx: CanvasRenderingContext2D,
    outW: number,
    outH: number,
    timeSec: number
  ) => {
    const t = ((timeSec % LIZZARD_FILM_DURATION) + LIZZARD_FILM_DURATION) % LIZZARD_FILM_DURATION;
    const scale = outW / 1080; // design coordinates normalized to 1080×1920!

    // ------------------------------------------------------------------
    // LAYER 1: Obsidian Dark Luxury Radial Studio Backdrop (Zero Floor!)
    // ------------------------------------------------------------------
    ctx.save();
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, outW, outH);

    // Subtle atmospheric obsidian halo behind the bottle in Acts 2–6 (pure #000000 in Act 1 & Act 7)
    let haloAlpha = 0;
    let haloColor = '28, 33, 42';
    let haloCenterY = outH * 0.48;
    let haloRadius = outW * 0.85;

    if (t >= 2.65 && t < 5.1) {
      haloAlpha = smoothstep(2.65, 2.9, t) * 0.92;
      haloColor = '30, 35, 44';
      haloCenterY = outH * 0.46;
    } else if (t >= 5.1 && t < 7.88) {
      haloAlpha = 0.78;
      haloColor = '22, 27, 36';
      haloCenterY = outH * 0.44;
    } else if (t >= 7.88 && t < 11.12) {
      haloAlpha = 0.55;
      haloColor = '20, 24, 32';
      haloCenterY = outH * 0.48;
    } else if (t >= 11.12 && t < 14.0) {
      haloAlpha = 0.62;
      haloColor = '24, 29, 38';
      haloCenterY = outH * 0.48;
    } else if (t >= 14.0 && t < 18.24) {
      haloAlpha = lerp(0.32, 0.76, smoothstep(14.0, 15.8, t));
      // Subtle emerald/obsidian dark tint during the color-flash beat just like Frame 15!
      if (t >= 14.68 && t < 15.35) {
        haloColor = '18, 36, 28';
      } else {
        haloColor = '24, 28, 36';
      }
      haloCenterY = outH * 0.50;
      haloRadius = outW * 0.98;
    }

    if (haloAlpha > 0.005) {
      const grad = ctx.createRadialGradient(
        outW * 0.5,
        haloCenterY,
        outW * 0.04,
        outW * 0.5,
        haloCenterY,
        haloRadius
      );
      grad.addColorStop(0, `rgba(${haloColor}, ${haloAlpha})`);
      grad.addColorStop(0.55, `rgba(${haloColor}, ${haloAlpha * 0.36})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, outW, outH);
    }

    ctx.restore();

    // ------------------------------------------------------------------
    // LAYER 2: Real-Time 3D Three.js Lizzard Flask Render (Transparent Alpha)
    // ------------------------------------------------------------------
    if (t < 18.24) {
      // Ensure WebGL buffer matches target aspect cleanly (only resizes if needed)
      const targetGlW = Math.min(outW, isSoftwareGl ? 540 : 1080);
      const targetGlH = Math.round(targetGlW * (outH / outW));
      if (glCanvas.width !== targetGlW || glCanvas.height !== targetGlH) {
        renderer.setPixelRatio(1);
        renderer.setSize(targetGlW, targetGlH, false);
        camera.aspect = targetGlW / targetGlH;
        camera.updateProjectionMatrix();
      }

      evaluate3DScene(t);
      renderer.render(scene, camera);
      ctx.drawImage(glCanvas, 0, 0, outW, outH);
    }

    // ------------------------------------------------------------------
    // LAYER 3 (FOREGROUND ONLY): High-Contrast Mobile-Readable Typography
    // Placed strictly in clean open dark safe zones — NEVER hidden behind bottles!
    // ------------------------------------------------------------------
    ctx.save();

    const drawMobileCaption = (
      headline: string,
      subtitle: string | null,
      centerY: number,
      alpha: number,
      headlineSize = 54,
      tracking = 5.5
    ) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
      ctx.shadowBlur = 18 * scale;
      ctx.shadowOffsetY = 2 * scale;

      ctx.font = `500 ${Math.round(headlineSize * scale)}px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      ctx.fillStyle = `rgba(248, 250, 253, ${alpha})`;
      drawTrackedText(ctx, headline, outW * 0.5, centerY, tracking * scale);

      if (subtitle) {
        ctx.font = `400 ${Math.round(28 * scale)}px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        ctx.fillStyle = `rgba(202, 210, 224, ${alpha * 0.88})`;
        drawTrackedText(ctx, subtitle, outW * 0.5, centerY + 56 * scale, 2.8 * scale);
      }
      ctx.restore();
    };

    // ACT 2 Lower Safe-Zone Callout while wide lid hovers above stainless neck
    if (t >= 3.05 && t < 5.02) {
      const a = smoothstep(3.08, 3.45, t) * (1 - smoothstep(4.68, 5.0, t));
      drawMobileCaption('WIDE MOUTH', '18/8 stainless steel', outH * 0.835, a * 0.96, 52, 6.0);
    }

    // ACT 4 Lower Safe-Zone Callout (cleanly below macro hinged lid, zero overlap!)
    if (t >= 8.05 && t < 11.05) {
      const a = smoothstep(8.08, 8.48, t) * (1 - smoothstep(10.62, 11.02, t));
      drawMobileCaption('HINGED CHUG LID', 'leak-proof · easy carry', outH * 0.785, a * 0.96, 54, 5.5);
    }

    // ACT 5 Upper Safe-Zone Callout (cleanly above smooth blank recessed base!)
    if (t >= 11.22 && t < 13.95) {
      const y = outH * 0.195;

      // Phrase 1: "DOUBLE WALL" (11.22s -> 12.50s)
      const a1 = smoothstep(11.25, 11.58, t) * (1 - smoothstep(12.22, 12.52, t));
      drawMobileCaption('DOUBLE WALL', 'seamless stainless base', y, a1 * 0.96, 56, 6.0);

      // Phrase 2: "VACUUM INSULATED" (12.44s -> 13.92s)
      const a2 = smoothstep(12.44, 12.76, t) * (1 - smoothstep(13.62, 13.92, t));
      drawMobileCaption('VACUUM INSULATED', 'hot 12h · cold 24h', y, a2 * 0.96, 54, 5.2);
    }

    // ACT 6 Foreground Mobile-Readable Callouts (cleanly ABOVE single bottle, then BELOW 5-bottle V-lineup!)
    if (t >= 14.05 && t < 15.55) {
      const a = smoothstep(14.08, 14.42, t) * (1 - smoothstep(15.22, 15.52, t));
      drawMobileCaption('6 SIGNATURE FINISHES', 'solid matte & smooth ombre', outH * 0.175, a * 0.96, 52, 4.8);
    }
    if (t >= 15.65 && t < 18.18) {
      const a = smoothstep(15.68, 16.12, t) * (1 - smoothstep(17.78, 18.15, t));
      drawMobileCaption('FIND YOUR FINISH', 'built for every day', outH * 0.79, a * 0.96, 52, 5.4);
    }

    // ACT 7 Pure Black Minimalist Kinetic LIZZARD Brand Endcard (18.24s -> 22.20s)
    if (t >= 18.24) {
      const endFadeOut = 1 - smoothstep(21.75, 22.18, t);

      // Soft center bloom behind wordmark
      const bloomAlpha = smoothstep(18.55, 19.65, t) * 0.16 * endFadeOut;
      if (bloomAlpha > 0.002) {
        const bGrad = ctx.createRadialGradient(
          outW * 0.5,
          outH * 0.5,
          0,
          outW * 0.5,
          outH * 0.5,
          outW * 0.45
        );
        bGrad.addColorStop(0, `rgba(180, 198, 225, ${bloomAlpha})`);
        bGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = bGrad;
        ctx.fillRect(0, 0, outW, outH);
      }

      // 1. Lizzard Shield Emblem reveal (18.38s -> lifts upward at 19.05s)
      const shieldIn = smoothstep(18.38, 18.92, t);
      const lift = easeInOutCubic(seg(t, 19.02, 19.72));
      const shieldAlpha = shieldIn * endFadeOut;

      if (shieldAlpha > 0.01 && whiteShieldCanvas) {
        const shieldSize = lerp(142, 120, lift) * scale;
        const shieldY = outH * 0.5 - lift * 104 * scale;
        ctx.save();
        ctx.globalAlpha = shieldAlpha * 0.98;
        const wipe = easeOutCubic(seg(t, 18.38, 18.96));
        ctx.beginPath();
        ctx.rect(
          outW * 0.5 - shieldSize * 0.55,
          shieldY - shieldSize * 0.55,
          shieldSize * 1.1 * wipe,
          shieldSize * 1.1
        );
        ctx.clip();
        ctx.drawImage(
          whiteShieldCanvas,
          outW * 0.5 - shieldSize * 0.5,
          shieldY - shieldSize * 0.5,
          shieldSize,
          shieldSize
        );
        ctx.restore();
      }

      // 2. Crisp high-contrast "L I Z Z A R D" wordmark (19.12s -> 22.20s)
      const wordIn = smoothstep(19.12, 19.78, t);
      if (wordIn > 0.01) {
        const wordSize = Math.round(82 * scale);
        ctx.font = `500 ${wordSize}px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        ctx.fillStyle = `rgba(250, 252, 255, ${wordIn * endFadeOut * 0.98})`;
        const tracking = lerp(34, 22, easeOutCubic(seg(t, 19.12, 20.15))) * scale;
        drawTrackedText(ctx, 'LIZZARD', outW * 0.5, outH * 0.5 + 20 * scale, tracking);
      }

      // 3. Readable mobile tagline (20.05s -> 22.20s)
      const tagIn = smoothstep(20.05, 20.68, t);
      if (tagIn > 0.01) {
        const tagSize = Math.round(30 * scale);
        ctx.font = `400 ${tagSize}px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        ctx.fillStyle = `rgba(202, 210, 224, ${tagIn * endFadeOut * 0.88})`;
        drawTrackedText(
          ctx,
          'double wall vacuum insulated',
          outW * 0.5,
          outH * 0.5 + 94 * scale,
          3.4 * scale
        );
      }
    }

    // Ultra-subtle filmic edge vignette (Acts 2–6 only)
    if (t >= 2.65 && t < 18.24) {
      const vig = ctx.createRadialGradient(
        outW * 0.5,
        outH * 0.5,
        outW * 0.34,
        outW * 0.5,
        outH * 0.5,
        outH * 0.68
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.46)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, outW, outH);
    }

    ctx.restore();
  };

  return {
    setHeroFinish,
    setLogoImage,
    resizeWebGL,
    renderCompositeFrame,
    dispose: () => {
      heroRig.dispose();
      flankRigs.forEach((r) => r.dispose());
      textures.dispose();
      envRT.dispose();
      renderer.dispose();
    },
  };
}
