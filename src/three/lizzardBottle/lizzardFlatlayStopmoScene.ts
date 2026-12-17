import * as THREE from 'three';
import {
  createLizzardBottle,
  LIZZARD_FINISHES,
  LizzardBottleRig,
  LizzardFinishId,
  LizzardFinishSpec,
} from './lizzardBottleGeometry';
import { createLizzardTextures, LizzardTextureBundle } from './lizzardTextures';
import { FLATLAY_STOPMO_DURATION } from '../../audio/lizzardEditorialAudio';
import { CommercialActMeta } from './lizzardCommercialScene';

export const LIZZARD_FLATLAY_STOPMO_ACTS: CommercialActMeta[] = [
  {
    id: 1,
    title: 'Diagonal Solo & Corner Pop-In',
    subtitle: '0.00s–1.40s · Top-down flat-lay hero at -42° · corner flasks snap in at 0.68s',
    startSec: 0.0,
    endSec: 1.4,
    cameraNote: '90° overhead editorial flat-lay · dusty rose backdrop · soft drop shadows',
  },
  {
    id: 2,
    title: '10fps Stop-Motion Diagonal Parade',
    subtitle: '1.40s–3.84s · Tactile 100ms stepped grid of all 6 Lizzard finishes marching across frame',
    startSec: 1.4,
    endSec: 3.84,
    cameraNote: 'Quantized 10fps stop-motion parquet grid · real tactile camera cadence',
  },
  {
    id: 3,
    title: 'Stop-Motion Pinwheel Spin',
    subtitle: '3.84s–4.76s · 9 discrete stop-motion rotation steps spinning center flask bolt upright',
    startSec: 3.84,
    endSec: 4.76,
    cameraNote: 'Stepped 80ms clockwork pinwheel spin locking straight at 4.76s',
  },
  {
    id: 4,
    title: 'Upright Flat-Lay Beat Hold',
    subtitle: '4.76s–6.16s · Locked centered overhead hero building tension on the handclaps',
    startSec: 4.76,
    endSec: 6.16,
    cameraNote: 'Dead-center vertical alignment on dusty rose editorial paper',
  },
  {
    id: 5,
    title: '360ms Color-Block Strobe Finale',
    subtitle: '6.16s–9.12s · Exact clap-synced colorway & pastel backdrop hard cuts into Matte Black lock',
    startSec: 6.16,
    endSec: FLATLAY_STOPMO_DURATION,
    cameraNote: 'Zero-drift position lock · 7 rapid color-block swaps on exact 0.36s claps',
  },
];

export function getFlatlayStopmoActForTime(t: number): CommercialActMeta {
  const clamped = Math.max(0, Math.min(FLATLAY_STOPMO_DURATION - 0.001, t));
  for (let i = LIZZARD_FLATLAY_STOPMO_ACTS.length - 1; i >= 0; i--) {
    if (clamped >= LIZZARD_FLATLAY_STOPMO_ACTS[i].startSec) {
      return LIZZARD_FLATLAY_STOPMO_ACTS[i];
    }
  }
  return LIZZARD_FLATLAY_STOPMO_ACTS[0];
}

/** Crisp bright overhead softbox PMREM for clean top-down product flat-lay photography. */
function buildFlatlayStudioEnv(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#303338');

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

  // Large diffused top-left overhead softbox (matches top-left key -> bottom-right shadow!)
  addPanel(11.0, 14.0, [-5.5, 6.5, 11.0], [0, 0, 0], '#ffffff', 3.4);
  // Subtle right fill strip so dark matte flasks show cylindrical contour cleanly
  addPanel(5.0, 14.0, [9.5, -2.0, 6.5], [0, 0, 0], '#f5f6f8', 2.0);
  // Dark negative-fill strip along bottom-right edge for crisp cylindrical roll-off
  addPanel(5.5, 14.0, [7.5, -7.5, 4.0], [0, 0, 0], '#0a0b0d', 1.0);
  // Soft warm ambient bounce
  addPanel(14.0, 14.0, [0, 0, -9.0], [0, 0, 0], '#e0d6d8', 1.4);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
  return rt;
}

interface FlatlayActor {
  pivot: THREE.Group;
  rig: LizzardBottleRig;
}

interface ColorBlockCue {
  startSec: number;
  finishId: LizzardFinishId;
  bgHex: string;
  bgEdgeHex: string;
  shadowRgba: string;
}

export interface LizzardFlatlayStopmoDirector {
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

export function createLizzardFlatlayStopmoDirector(
  initialWidth = 540,
  initialHeight = 960,
  initialFinishId: LizzardFinishId = 'olive-green'
): LizzardFlatlayStopmoDirector {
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
  renderer.toneMappingExposure = 1.09;
  renderer.shadowMap.enabled = false;

  const scene = new THREE.Scene();
  scene.background = null;

  const envRT = buildFlatlayStudioEnv(renderer);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.94;

  // Crisp telephoto overhead flat-lay lens (minimizes perspective distortion so flat-lay looks truly top-down!)
  const camera = new THREE.PerspectiveCamera(24, initialWidth / initialHeight, 0.1, 100);
  camera.position.set(0, 0, 21.8);
  camera.lookAt(0, 0, 0);

  const maxAniso = isSoftwareGl ? 2 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const textures: LizzardTextureBundle = createLizzardTextures(maxAniso);

  const getSpec = (id: LizzardFinishId): LizzardFinishSpec =>
    LIZZARD_FINISHES.find((f) => f.id === id) ?? LIZZARD_FINISHES[0];

  const makeActor = (finishId: LizzardFinishId, name: string): FlatlayActor => {
    const pivot = new THREE.Group();
    pivot.name = name;
    const rig = createLizzardBottle(textures, getSpec(finishId));
    rig.root.position.y = -3.02;
    // Let the hinged carry loop flare gently outward to the left just like a real bottle resting flat!
    rig.setHandleAngleDeg(18);
    rig.setSpoutOpenFactor(0);
    rig.setChugCapPopFactor(0);
    rig.setLidUnscrewFactor(0);
    rig.setCondensationFactor(0);
    pivot.add(rig.root);
    scene.add(pivot);
    return { pivot, rig };
  };

  let currentHeroFinish: LizzardFinishId = initialFinishId;

  // 1 dedicated hero actor + 8 grid parade actors covering all 6 real Lizzard finishes cleanly
  const heroActor = makeActor(currentHeroFinish, 'FlatlayHero');
  const gridPalette: LizzardFinishId[] = [
    'ocean-blue',
    'pastel-ombre',
    'hot-pink',
    'olive-green',
    'charcoal-ombre',
    'matte-black',
    'ocean-blue',
    'pastel-ombre',
    'hot-pink',
    'olive-green',
    'matte-black',
    'charcoal-ombre',
  ];
  const gridActors: FlatlayActor[] = gridPalette.map((fid, idx) =>
    makeActor(fid, `FlatlayGrid_${idx}`)
  );

  // --- Overhead Editorial Studio Lighting (Top-Left Key -> Bottom-Right Shadow!) ---
  const hemiLight = new THREE.HemisphereLight('#fffaf8', '#52494c', 0.78);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#ffffff', 2.85);
  keyLight.position.set(-6.5, 7.2, 10.5);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight('#f8f0f4', 1.25);
  fillLight.position.set(7.5, -4.5, 7.0);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight('#ffffff', 1.45);
  rimLight.position.set(-4.0, 9.5, -2.5);
  scene.add(rimLight);

  const setLogoImage = (img: HTMLImageElement) => {
    heroActor.rig.setEmbossedLogoFromImage(img, maxAniso);
    for (const g of gridActors) g.rig.setEmbossedLogoFromImage(img, maxAniso);
  };

  const setHeroFinish = (finishId: LizzardFinishId) => {
    currentHeroFinish = finishId;
  };

  const resizeWebGL = (width: number, height: number, maxPixelRatio?: number) => {
    const dpr = maxPixelRatio ?? Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  let lastAppliedHeroFinish: LizzardFinishId | null = null;
  const applyHeroFinishIfNeeded = (fid: LizzardFinishId) => {
    if (lastAppliedHeroFinish !== fid) {
      heroActor.rig.applyFinish(getSpec(fid));
      lastAppliedHeroFinish = fid;
    }
  };

  // Exact beat-synced editorial color-block strobe table (matches 6.16, 6.52, 6.88, 7.24, 7.60, 7.96, 8.32s!)
  const getStrobeCue = (t: number): ColorBlockCue => {
    const heroPrimary = currentHeroFinish;
    const altA: LizzardFinishId = heroPrimary === 'hot-pink' ? 'olive-green' : 'hot-pink';
    const altB: LizzardFinishId = heroPrimary === 'charcoal-ombre' ? 'ocean-blue' : 'charcoal-ombre';
    const altC: LizzardFinishId = heroPrimary === 'pastel-ombre' ? 'hot-pink' : 'pastel-ombre';
    const altD: LizzardFinishId = heroPrimary === 'ocean-blue' ? 'olive-green' : 'ocean-blue';
    const finale: LizzardFinishId = heroPrimary === 'matte-black' ? 'matte-black' : 'matte-black';

    const cues: ColorBlockCue[] = [
      {
        startSec: 0.0,
        finishId: heroPrimary,
        bgHex: '#d7909b',
        bgEdgeHex: '#c67d89',
        shadowRgba: 'rgba(54, 18, 28, 0.34)',
      },
      {
        startSec: 6.16,
        finishId: altA,
        bgHex: '#e0c258',
        bgEdgeHex: '#cfaf44',
        shadowRgba: 'rgba(66, 52, 10, 0.32)',
      },
      {
        startSec: 6.52,
        finishId: altB,
        bgHex: '#9ec4bc',
        bgEdgeHex: '#89b2a9',
        shadowRgba: 'rgba(20, 46, 42, 0.32)',
      },
      {
        startSec: 6.88,
        finishId: altC,
        bgHex: '#46a8c4',
        bgEdgeHex: '#3393b0',
        shadowRgba: 'rgba(10, 42, 56, 0.34)',
      },
      {
        startSec: 7.24,
        finishId: altD,
        bgHex: '#caa57c',
        bgEdgeHex: '#b89166',
        shadowRgba: 'rgba(54, 34, 16, 0.34)',
      },
      {
        startSec: 7.6,
        finishId: heroPrimary,
        bgHex: '#d7909b',
        bgEdgeHex: '#c67d89',
        shadowRgba: 'rgba(54, 18, 28, 0.34)',
      },
      {
        startSec: 7.96,
        finishId: altA,
        bgHex: '#e0c258',
        bgEdgeHex: '#cfaf44',
        shadowRgba: 'rgba(66, 52, 10, 0.32)',
      },
      {
        startSec: 8.32,
        finishId: finale,
        bgHex: '#f1f2f4',
        bgEdgeHex: '#e4e6ea',
        shadowRgba: 'rgba(20, 22, 28, 0.28)',
      },
    ];

    for (let i = cues.length - 1; i >= 0; i--) {
      if (t >= cues[i].startSec) return cues[i];
    }
    return cues[0];
  };

  const renderCompositeFrame = (
    ctx: CanvasRenderingContext2D,
    outW: number,
    outH: number,
    timeSec: number
  ) => {
    const t = ((timeSec % FLATLAY_STOPMO_DURATION) + FLATLAY_STOPMO_DURATION) % FLATLAY_STOPMO_DURATION;
    const cue = getStrobeCue(t);

    // 1. Editorial Matte Paper Backdrop (Soft radial vignette from overhead softbox — zero floor seam!)
    const bgGrad = ctx.createRadialGradient(
      outW * 0.42,
      outH * 0.38,
      outW * 0.08,
      outW * 0.5,
      outH * 0.5,
      outH * 0.78
    );
    bgGrad.addColorStop(0.0, cue.bgHex);
    bgGrad.addColorStop(1.0, cue.bgEdgeHex);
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

    // Reset visibility
    heroActor.pivot.visible = false;
    for (const g of gridActors) g.pivot.visible = false;

    const DIAG_RAD = -0.74; // ~ -42.4° (cap top-right, base bottom-left matching reference exactly!)
    const cosD = Math.cos(DIAG_RAD);
    const sinD = Math.sin(DIAG_RAD);

    if (t < 1.4) {
      // =========================================================================
      // ACT 1 (0.00s – 1.40s): Diagonal Solo -> Stop-Motion Corner Pop-In at 0.68s!
      // =========================================================================
      applyHeroFinishIfNeeded(cue.finishId);
      heroActor.pivot.visible = true;
      heroActor.pivot.position.set(0.08, 0.05, 0);
      heroActor.pivot.rotation.set(0.0, 0.0, DIAG_RAD);
      heroActor.pivot.scale.setScalar(1.02);

      if (t >= 0.68) {
        // 4 surrounding corner flasks pop instantaneously into place in crisp stop-motion!
        const corners: Array<[number, number, number]> = [
          [-2.35, 3.65, DIAG_RAD],  // Top-left blue
          [2.35, -3.55, DIAG_RAD],  // Bottom-right hot-pink
          [1.65, 4.95, DIAG_RAD],   // Upper-right peek
          [-3.85, -3.35, DIAG_RAD], // Lower-left peek
        ];
        for (let i = 0; i < corners.length; i++) {
          gridActors[i].pivot.visible = true;
          gridActors[i].pivot.position.set(corners[i][0], corners[i][1], 0);
          gridActors[i].pivot.rotation.set(0, 0, corners[i][2]);
          gridActors[i].pivot.scale.setScalar(1.0);
        }
      }
    } else if (t < 3.84) {
      // =========================================================================
      // ACT 2 (1.40s – 3.84s): Tactile 10fps Stop-Motion Diagonal Conveyor Parade!
      // =========================================================================
      const stepIdx = Math.floor((t - 1.4) / 0.1); // Strict 10fps stop-motion quantization!
      const travel = stepIdx * 1.45;

      // 3 diagonal lanes × 4 staggered bottles per lane = 12 seamless tiled bottles marching diagonally!
      const laneOffsets = [-3.1, 0.0, 3.1];
      const spacingAlong = 7.4;
      const totalSpan = spacingAlong * 4;

      // Unit vectors along (-42°) bottle axis (pointing top-right) and perpendicular (bottom-right)
      const alongX = -sinD; // +0.674
      const alongY = cosD;  // +0.738
      const perpX = cosD;   // +0.738
      const perpY = sinD;   // -0.674

      for (let idx = 0; idx < gridActors.length; idx++) {
        const lane = idx % 3;
        const slot = Math.floor(idx / 3);
        const laneShift = lane * 2.55;
        // Alternating lanes march in opposite diagonal directions for rich graphic stop-motion rhythm!
        const dirSign = lane === 1 ? -1 : 1;
        const rawAlong = slot * spacingAlong + laneShift + dirSign * travel;
        const wrappedAlong = (((rawAlong % totalSpan) + totalSpan) % totalSpan) - totalSpan * 0.5;
        const lanePos = laneOffsets[lane];

        const wx = alongX * wrappedAlong + perpX * lanePos;
        const wy = alongY * wrappedAlong + perpY * lanePos;

        gridActors[idx].pivot.visible = true;
        gridActors[idx].pivot.position.set(wx, wy, 0);
        gridActors[idx].pivot.rotation.set(0, 0, DIAG_RAD);
        gridActors[idx].pivot.scale.setScalar(0.98);
      }
    } else if (t < 4.76) {
      // =========================================================================
      // ACT 3 (3.84s – 4.76s): Tactile Stop-Motion Pinwheel Spin to Upright!
      // =========================================================================
      applyHeroFinishIfNeeded(cue.finishId);
      heroActor.pivot.visible = true;
      heroActor.pivot.position.set(0, 0, 0);
      heroActor.pivot.scale.setScalar(1.02);

      if (t < 4.04) {
        // Brief diagonal hold with corner peeks before clearing for solo spin
        heroActor.pivot.rotation.set(0, 0, DIAG_RAD);
        gridActors[0].pivot.visible = true;
        gridActors[0].pivot.position.set(-2.35, 3.65, 0);
        gridActors[0].pivot.rotation.set(0, 0, DIAG_RAD);
        gridActors[2].pivot.visible = true;
        gridActors[2].pivot.position.set(2.35, -3.55, 0);
        gridActors[2].pivot.rotation.set(0, 0, DIAG_RAD);
      } else {
        // 9 crisp stop-motion rotation steps (80ms each) spinning smoothly to bolt upright (0°)!
        const spinStep = Math.min(8, Math.floor((t - 4.04) / 0.08));
        const spinAngles = [
          0.26,       // +15°
          1.12,       // +64°
          2.02,       // +116°
          2.88,       // +165°
          3.72,       // +213°
          4.55,       // +261°
          5.32,       // +305°
          5.88,       // +337°
          Math.PI * 2 // 360° -> Upright Lock!
        ];
        heroActor.pivot.rotation.set(0, 0, spinAngles[spinStep]);
      }
    } else {
      // =========================================================================
      // ACT 4 & 5 (4.76s – 9.12s): Dead-Center Upright Hero & 360ms Color-Block Strobe!
      // =========================================================================
      applyHeroFinishIfNeeded(cue.finishId);
      heroActor.pivot.visible = true;
      heroActor.pivot.position.set(0, 0, 0);
      heroActor.pivot.rotation.set(0, 0, 0);
      heroActor.pivot.scale.setScalar(1.04);
    }

    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(scene, camera);

    // 2. Composite WebGL flat-lay bottles with authentic directional overhead studio drop-shadow!
    ctx.save();
    ctx.shadowColor = cue.shadowRgba;
    ctx.shadowBlur = outW * 0.036;
    ctx.shadowOffsetX = outW * 0.022;
    ctx.shadowOffsetY = outW * 0.026;
    ctx.drawImage(glCanvas, 0, 0, outW, outH);
    ctx.restore();
  };

  return {
    renderCompositeFrame,
    resizeWebGL,
    setLogoImage,
    setHeroFinish,
    dispose: () => {
      heroActor.rig.dispose();
      for (const g of gridActors) g.rig.dispose();
      textures.dispose();
      envRT.dispose();
      renderer.dispose();
    },
  };
}
