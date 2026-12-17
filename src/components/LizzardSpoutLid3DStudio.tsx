import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Columns2,
  Hand,
  Orbit,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import { createFlowLidTextures } from '../three/lizzardBottle/flowLidTextures';
import { createLizzardTextures } from '../three/lizzardBottle/lizzardTextures';
import { loadLizzardLogoImage } from '../three/lizzardBottle/lizzardLogoRelief';
import {
  createStandaloneSpoutLid,
  SPOUT_LID_COLORS,
  SpoutHandleVariant,
  SpoutLidColorId,
  SpoutLidRig,
} from '../three/lizzardBottle/spoutLidGeometry';
import {
  SILICONE_BAND_COLORS,
  SiliconeBandColorId,
} from '../three/lizzardBottle/siliconeBandGeometry';

const DEFAULT_BAND_FOR_LID: Record<SpoutLidColorId, SiliconeBandColorId> = {
  'matte-black': 'obsidian-black',
  'desert-sand': 'desert-sand',
  mint: 'mint',
  'chalk-white': 'chalk-white',
  'hot-pink': 'hot-magenta',
};

type NavToolMode = 'orbit' | 'pan';
type BackdropMode = 'studio-white' | 'studio-gray' | 'obsidian-dark';

type SpoutCamPresetId =
  | 'hero-34'
  | 'side-profile'
  | 'top-view'
  | 'open-spout'
  | 'front-brand'
  | 'underside';

interface SpoutCamPreset {
  id: SpoutCamPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  refPhoto: string;
  refCaption: string;
}

const SPOUT_CAM_PRESETS: SpoutCamPreset[] = [
  {
    id: 'hero-34',
    label: 'Hero 3/4',
    position: [3.2, 8.8, 12.6],
    target: [-1.1, 2.0, 0.0],
    refPhoto: '/assets/aistudio/image_ac6c4314.png',
    refCaption: 'Black Spout Lid 3/4 Reference',
  },
  {
    id: 'side-profile',
    label: 'Side Profile',
    position: [-0.8, 3.3, 15.8],
    target: [-1.1, 2.1, 0.0],
    refPhoto: '/assets/aistudio/image_8fcfb2c9.png',
    refCaption: 'Side Profile & Hinge Pin Reference',
  },
  {
    id: 'top-view',
    label: 'Top View',
    position: [0.6, 19.5, 0.01],
    target: [-1.1, 2.2, 0.0],
    refPhoto: '/assets/aistudio/image_56aca14a.png',
    refCaption: 'Top-Down Dual-Window & Crest Reference',
  },
  {
    id: 'open-spout',
    label: 'Open Spout',
    position: [1.6, 9.2, 13.4],
    target: [-1.4, 2.4, 0.0],
    refPhoto: '/assets/aistudio/image_094c46ac.png',
    refCaption: 'Unscrewed & Flipped Open Reference',
  },
  {
    id: 'front-brand',
    label: 'Front Brand',
    position: [8.8, 7.2, 11.2],
    target: [-0.4, 2.2, 0.0],
    refPhoto: '/assets/aistudio/image_1b705109.png',
    refCaption: 'Front LIZZARD Band & Cap Reference',
  },
  {
    id: 'underside',
    label: 'Underside',
    position: [5.2, -10.8, 10.6],
    target: [-0.4, 1.0, 0.0],
    refPhoto: '/assets/aistudio/image_094c46ac.png',
    refCaption: 'Internal Wide-Mouth Threads & O-Ring',
  },
];

interface BackdropSpec {
  id: BackdropMode;
  label: string;
  bgHex: string;
  isLight: boolean;
  envIntensity: number;
  exposure: number;
  keyIntensity: number;
  fillIntensity: number;
  rimIntensity: number;
}

const BACKDROPS: BackdropSpec[] = [
  {
    id: 'studio-white',
    label: 'Studio White',
    bgHex: '#f6f7f9',
    isLight: true,
    envIntensity: 1.05,
    exposure: 1.12,
    keyIntensity: 2.65,
    fillIntensity: 0.75,
    rimIntensity: 1.18,
  },
  {
    id: 'studio-gray',
    label: 'Neutral Slate',
    bgHex: '#252830',
    isLight: false,
    envIntensity: 1.15,
    exposure: 1.18,
    keyIntensity: 2.85,
    fillIntensity: 0.80,
    rimIntensity: 1.48,
  },
  {
    id: 'obsidian-dark',
    label: 'Obsidian',
    bgHex: '#0d0f13',
    isLight: false,
    envIntensity: 1.25,
    exposure: 1.22,
    keyIntensity: 3.05,
    fillIntensity: 0.84,
    rimIntensity: 1.65,
  },
];

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export const LizzardSpoutLid3DStudio: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [handleVariant, setHandleVariant] = useState<SpoutHandleVariant>('easy-grip');
  const [colorId, setColorId] = useState<SpoutLidColorId>('matte-black');
  const [bandColorId, setBandColorId] = useState<SiliconeBandColorId>('obsidian-black');
  const [bandMatchesLid, setBandMatchesLid] = useState(true);
  const [backdropMode, setBackdropMode] = useState<BackdropMode>('studio-white');
  const [toolMode, setToolMode] = useState<NavToolMode>('orbit');
  const [spacePanning, setSpacePanning] = useState(false);
  const [activePreset, setActivePreset] = useState<SpoutCamPresetId>('hero-34');
  const [comparePhoto, setComparePhoto] = useState(false);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [turntable, setTurntable] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Mechanical state (drives smooth damped kinematics inside Three.js)
  const [openPct, setOpenPct] = useState(0);
  const [handleDeg, setHandleDeg] = useState(54);
  const [explodePct, setExplodePct] = useState(0);
  const [bandSlipPct, setBandSlipPct] = useState(0);

  // Imperative Three.js refs
  const rigRef = useRef<SpoutLidRig | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const lightsRef = useRef<{
    key: THREE.DirectionalLight;
    fill: THREE.DirectionalLight;
    rim: THREE.DirectionalLight;
  } | null>(null);
  const isSoftwareGlRef = useRef(false);
  const requestRenderRef = useRef<() => void>(() => {});
  const turntableRef = useRef(false);

  const mechTargetRef = useRef({
    openFactor: 0,
    handleDeg: 54,
    explode: 0,
    bandSlip: 0,
  });
  const mechCurrentRef = useRef({
    openFactor: 0,
    handleDeg: 54,
    explode: 0,
    bandSlip: 0,
  });

  const camGoalPosRef = useRef<THREE.Vector3 | null>(null);
  const camGoalTargetRef = useRef<THREE.Vector3 | null>(null);
  const camAnimActiveRef = useRef(false);

  const openPctRef = useRef(openPct);
  const handleDegRef = useRef(handleDeg);
  const bandSlipPctRef = useRef(bandSlipPct);
  openPctRef.current = openPct;
  handleDegRef.current = handleDeg;
  bandSlipPctRef.current = bandSlipPct;

  const activeColor =
    SPOUT_LID_COLORS.find((c) => c.id === colorId) ?? SPOUT_LID_COLORS[0];
  const activeBandColor =
    SILICONE_BAND_COLORS.find((c) => c.id === bandColorId) ?? SILICONE_BAND_COLORS[0];
  const activeBackdrop =
    BACKDROPS.find((b) => b.id === backdropMode) ?? BACKDROPS[0];
  const activePresetSpec =
    SPOUT_CAM_PRESETS.find((p) => p.id === activePreset) ?? SPOUT_CAM_PRESETS[0];
  const effectiveTool: NavToolMode = spacePanning ? 'pan' : toolMode;

  // Dynamically match all 10 uploaded reference photos (4 Easy Grip + 6 Classic) to the active variant, color & camera angle
  let comparePhotoUrl = activePresetSpec.refPhoto;
  let comparePhotoCaption = activePresetSpec.refCaption;
  if (handleVariant === 'easy-grip') {
    if (activePreset === 'top-view') {
      if (colorId === 'desert-sand') {
        comparePhotoUrl = '/assets/aistudio/image_41e7dc1a.png';
        comparePhotoCaption = 'Easy Grip Sand & Olive Top-Down Reference';
      } else {
        comparePhotoUrl = '/assets/aistudio/image_db1a158a.png';
        comparePhotoCaption = 'Easy Grip Black & Charcoal Top-Down Reference';
      }
    } else if (activePreset === 'side-profile') {
      if (colorId === 'mint') {
        comparePhotoUrl = '/assets/aistudio/image_7188de21.png';
        comparePhotoCaption = 'Easy Grip Mint & Teal Raised Side Reference';
      } else {
        comparePhotoUrl = '/assets/aistudio/image_439b5610.png';
        comparePhotoCaption = 'Easy Grip White & Gray Resting Side Reference';
      }
    } else if (activePreset === 'hero-34') {
      comparePhotoUrl =
        colorId === 'desert-sand'
          ? '/assets/aistudio/image_41e7dc1a.png'
          : colorId === 'mint'
          ? '/assets/aistudio/image_7188de21.png'
          : colorId === 'chalk-white'
          ? '/assets/aistudio/image_439b5610.png'
          : '/assets/aistudio/image_db1a158a.png';
      comparePhotoCaption = 'Spout Lid Easy Grip Reference';
    }
  } else if (activePreset === 'side-profile' && colorId === 'hot-pink') {
    comparePhotoUrl = '/assets/aistudio/image_e8e7ec5e.png';
    comparePhotoCaption = 'Hot Pink Side Profile & V-Flute Reference';
  }

  // One-click two-stage Unscrew & Flip Open / Close & Tighten
  const triggerOpenClose = useCallback((forceState?: 'open' | 'close') => {
    const currentlyOpen = openPctRef.current > 30;
    const wantOpen =
      forceState === 'open' ? true : forceState === 'close' ? false : !currentlyOpen;

    if (wantOpen) {
      // Fold handle cleanly downward underneath so the flipped-open twist cap clears it just like image_094c46ac.png
      if (handleDegRef.current > 36) {
        setHandleDeg(12);
        mechTargetRef.current.handleDeg = 12;
      }
      setOpenPct(100);
      mechTargetRef.current.openFactor = 1;
    } else {
      setOpenPct(0);
      mechTargetRef.current.openFactor = 0;
      if (handleDegRef.current < 24) {
        setHandleDeg(54);
        mechTargetRef.current.handleDeg = 54;
      }
    }
    requestRenderRef.current();
  }, []);

  // One-click / direct-3D-click carry handle articulation (lifts upright to 142° to pick up the flask, or lowers back to 54° rest)
  const triggerHandleToggle = useCallback(() => {
    const isLifted = handleDegRef.current >= 105;
    if (isLifted) {
      setHandleDeg(54);
      mechTargetRef.current.handleDeg = 54;
    } else {
      // Close spout cap cleanly first if open so the upright carry handle never clips the flipped-back cap
      if (openPctRef.current > 5) {
        setOpenPct(0);
        mechTargetRef.current.openFactor = 0;
      }
      setHandleDeg(142);
      mechTargetRef.current.handleDeg = 142;
    }
    requestRenderRef.current();
  }, []);

  // One-click / direct-3D-click interchangeable silicone band slip-off / snap-on
  const triggerBandSlipToggle = useCallback(() => {
    const isSlipped = bandSlipPctRef.current > 40;
    const nextPct = isSlipped ? 0 : 100;
    setBandSlipPct(nextPct);
    mechTargetRef.current.bandSlip = nextPct / 100;
    requestRenderRef.current();
  }, []);

  const triggerPreset = useCallback((presetId: SpoutCamPresetId) => {
    const preset = SPOUT_CAM_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePreset(presetId);

    // Automatically pose the Spout Lid to match the studio reference angle
    if (presetId === 'open-spout') {
      setOpenPct(100);
      mechTargetRef.current.openFactor = 1;
      setHandleDeg(12);
      mechTargetRef.current.handleDeg = 12;
    } else if (
      presetId === 'hero-34' ||
      presetId === 'side-profile' ||
      presetId === 'top-view' ||
      presetId === 'front-brand'
    ) {
      setOpenPct(0);
      mechTargetRef.current.openFactor = 0;
      const targetHandleDeg =
        handleVariant === 'easy-grip' && presetId === 'side-profile' && colorId === 'mint'
          ? 82
          : 54;
      setHandleDeg(targetHandleDeg);
      mechTargetRef.current.handleDeg = targetHandleDeg;
    }

    if (isSoftwareGlRef.current && cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(...preset.position);
      controlsRef.current.target.set(...preset.target);
      controlsRef.current.update();
      requestRenderRef.current();
      return;
    }

    camGoalPosRef.current = new THREE.Vector3(...preset.position);
    camGoalTargetRef.current = new THREE.Vector3(...preset.target);
    camAnimActiveRef.current = true;
    requestRenderRef.current();
  }, [colorId, handleVariant]);

  const handleExportPng = useCallback(() => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    if (!renderer || !scene || !camera) return;
    renderer.render(scene, camera);
    const dataUrl = renderer.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `lizzard-spout-lid-${handleVariant}-${colorId}-${activePreset}.png`;
    a.click();
  }, [activePreset, colorId, handleVariant]);

  // Sync sliders to mechanical targets
  useEffect(() => {
    mechTargetRef.current.openFactor = openPct / 100;
    requestRenderRef.current();
  }, [openPct]);

  useEffect(() => {
    mechTargetRef.current.handleDeg = handleDeg;
    requestRenderRef.current();
  }, [handleDeg]);

  useEffect(() => {
    mechTargetRef.current.explode = explodePct / 100;
    requestRenderRef.current();
  }, [explodePct]);

  useEffect(() => {
    mechTargetRef.current.bandSlip = bandSlipPct / 100;
    requestRenderRef.current();
  }, [bandSlipPct]);

  // Sync handle variant (Easy Grip vs Classic) live without re-initializing WebGL
  useEffect(() => {
    rigRef.current?.setHandleVariant(handleVariant);
    requestRenderRef.current();
  }, [handleVariant]);

  // Sync color finish live without re-initializing WebGL (preserve independent Mix & Match band color!)
  useEffect(() => {
    rigRef.current?.applyColor(activeColor);
    rigRef.current?.applyBandColor(activeBandColor);
    requestRenderRef.current();
  }, [activeColor, activeBandColor]);

  useEffect(() => {
    turntableRef.current = turntable;
    if (controlsRef.current && !isSoftwareGlRef.current) {
      controlsRef.current.autoRotate = turntable;
    }
    requestRenderRef.current();
  }, [turntable]);

  // Sync Backdrop & Studio Lighting
  useEffect(() => {
    const scene = sceneRef.current;
    const renderer = rendererRef.current;
    const lights = lightsRef.current;
    if (!scene || !renderer || !lights) return;
    scene.background = new THREE.Color(activeBackdrop.bgHex);
    scene.environmentIntensity = activeBackdrop.envIntensity;
    renderer.toneMappingExposure = activeBackdrop.exposure;
    lights.key.intensity = activeBackdrop.keyIntensity;
    lights.fill.intensity = activeBackdrop.fillIntensity;
    lights.rim.intensity = activeBackdrop.rimIntensity;
    requestRenderRef.current();
  }, [activeBackdrop]);

  // Sync Orbit vs Hand Pan tool into OrbitControls
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    if (effectiveTool === 'pan') {
      controls.mouseButtons = {
        LEFT: THREE.MOUSE.PAN,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.ROTATE,
      };
      controls.touches = {
        ONE: THREE.TOUCH.PAN,
        TWO: THREE.TOUCH.DOLLY_ROTATE,
      };
    } else {
      controls.mouseButtons = {
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN,
      };
      controls.touches = {
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      };
    }
  }, [effectiveTool]);

  // Keyboard shortcuts: V = Orbit, H = Pan, Space = Hold Pan, O = Unscrew/Open Spout, R = Reset View
  useEffect(() => {
    const isTyping = (el: EventTarget | null) => {
      if (!(el instanceof HTMLElement)) return false;
      return (
        el.tagName === 'INPUT' ||
        el.tagName === 'TEXTAREA' ||
        el.tagName === 'SELECT' ||
        el.isContentEditable
      );
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTyping(e.target)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setSpacePanning(true);
      } else if (e.key === 'v' || e.key === 'V') {
        setToolMode('orbit');
      } else if (e.key === 'h' || e.key === 'H') {
        setToolMode('pan');
      } else if (e.key === 'o' || e.key === 'O') {
        triggerOpenClose();
      } else if (e.key === 'g' || e.key === 'G') {
        triggerHandleToggle();
      } else if (e.key === 'b' || e.key === 'B') {
        triggerBandSlipToggle();
      } else if (e.key === 'r' || e.key === 'R') {
        triggerPreset('hero-34');
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') setSpacePanning(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [triggerOpenClose, triggerHandleToggle, triggerBandSlipToggle, triggerPreset]);

  // Mount Three.js scene once cleanly
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    isSoftwareGlRef.current = isSoftwareGl;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      });
    } catch (err) {
      setWebglError(
        err instanceof Error ? err.message : 'Unable to initialize 3D Spout Lid viewport.'
      );
      return;
    }

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.AgXToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    if (!isSoftwareGl) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.outline = 'none';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f6f7f9');
    sceneRef.current = scene;

    // Procedural RoomEnvironment studio IBL for crisp stainless pin & matte molded polypropylene edges
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 1.05;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      34,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      120
    );
    camera.position.set(3.2, 8.8, 12.6);
    cameraRef.current = camera;

    // --- Calibrated 3-Point + Underside Studio Lighting Rig ---
    const keyLight = new THREE.DirectionalLight(0xfffaf2, 2.65);
    keyLight.position.set(9.0, 13.5, 11.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 36;
      keyLight.shadow.camera.left = -10;
      keyLight.shadow.camera.right = 10;
      keyLight.shadow.camera.top = 10;
      keyLight.shadow.camera.bottom = -8;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.025;
      keyLight.shadow.radius = 3.5;
    }
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xeef3fa, 0x262932, 0.72);
    scene.add(hemiLight);

    const fillLight = new THREE.DirectionalLight(0xdce8fa, 0.75);
    fillLight.position.set(-10.5, 6.2, 8.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf2f6ff, 1.18);
    rimLight.position.set(-6.5, 9.0, -11.5);
    scene.add(rimLight);

    // Upward fill light so rotating underneath reveals internal bottle threads & silicone O-ring clearly
    const underLight = new THREE.DirectionalLight(0xe6ecf5, 0.95);
    underLight.position.set(3.5, -12.0, 5.5);
    scene.add(underLight);

    // Hardware-only overhead & side studio softboxes for crisp specular highlights across V-flutes & LIZZARD band
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const topStrip = new THREE.RectAreaLight(0xffffff, 2.4, 9.5, 4.5);
      topStrip.position.set(2.0, 12.5, 4.5);
      topStrip.lookAt(-0.5, 2.4, 0);
      scene.add(topStrip);

      const sideStrip = new THREE.RectAreaLight(0xf4f7ff, 1.85, 3.2, 8.5);
      sideStrip.position.set(-9.5, 4.2, 5.2);
      sideStrip.lookAt(-0.5, 2.2, 0);
      scene.add(sideStrip);
    }

    lightsRef.current = {
      key: keyLight,
      fill: fillLight,
      rim: rimLight,
    };

    // --- Construct Millimeter-Accurate Articulated 3D Spout Lid (Easy Grip default + Classic) ---
    const maxAniso = isSoftwareGl ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const lizzardTextures = createLizzardTextures(maxAniso);
    const flowTextures = createFlowLidTextures(maxAniso);
    const rig = createStandaloneSpoutLid(
      lizzardTextures,
      flowTextures,
      SPOUT_LID_COLORS[0],
      'easy-grip'
    );
    rigRef.current = rig;
    scene.add(rig.root);

    // Upgrade recessed top cap crest with exact official Lizzard emblem SDF
    let disposed = false;
    loadLizzardLogoImage()
      .then((img) => {
        if (disposed || rigRef.current !== rig) return;
        rig.setLogoFromImage(img, maxAniso);
        requestRenderRef.current();
      })
      .catch(() => {
        // Fallback neutral grain dish remains clean if asset unavailable
      });

    // --- Full 360° Free-Inspection OrbitControls ---
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(-1.1, 2.0, 0.0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.068;
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.panSpeed = 1.0;
    controls.minDistance = 4.2;
    controls.maxDistance = 36.0;
    controls.minPolarAngle = 0;
    controls.maxPolarAngle = Math.PI;
    controls.autoRotate = false;
    controls.autoRotateSpeed = 1.65;
    controls.update();
    controlsRef.current = controls;

    const onControlStart = () => {
      camGoalPosRef.current = null;
      camGoalTargetRef.current = null;
      camAnimActiveRef.current = false;
    };
    controls.addEventListener('start', onControlStart);

    // --- Direct 3D Click Raycasting (Click 6-fluted twist cap or tether arm to Unscrew & Flip Open / Close!) ---
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 5) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const hitCap = raycaster.intersectObject(rig.hitTargets.twistCap, true);
      if (hitCap.length > 0) {
        triggerOpenClose();
        return;
      }
      const hitHandle = raycaster.intersectObject(rig.hitTargets.handle, true);
      if (hitHandle.length > 0) {
        triggerHandleToggle();
        return;
      }
      const hitBand = raycaster.intersectObject(rig.hitTargets.siliconeBand, true);
      if (hitBand.length > 0) {
        triggerBandSlipToggle();
        return;
      }
      const hitArm = raycaster.intersectObject(rig.hitTargets.tetherArm, true);
      if (hitArm.length > 0) {
        triggerOpenClose();
        return;
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Pre-allocated vectors (zero per-frame GC)
    const posDelta = new THREE.Vector3();
    const targetDelta = new THREE.Vector3();
    const prevCamPos = new THREE.Vector3().copy(camera.position);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const stepSimulation = (dt: number): boolean => {
      let active = false;
      const cur = mechCurrentRef.current;
      const tgt = mechTargetRef.current;

      if (isSoftwareGl) {
        cur.openFactor = tgt.openFactor;
        cur.handleDeg = tgt.handleDeg;
        cur.explode = tgt.explode;
        cur.bandSlip = tgt.bandSlip;
      } else {
        // Silky paced two-stage unscrew-then-flip speed so both 540° rotation and 132° hinge swing read unmistakably
        const openDiff = tgt.openFactor - cur.openFactor;
        if (Math.abs(openDiff) > 0.001) {
          const maxRate = 1.05; // ~0.95s full unscrew + flip
          const step = THREE.MathUtils.damp(cur.openFactor, tgt.openFactor, 5.2, dt) - cur.openFactor;
          const clampedStep = Math.sign(step) * Math.min(Math.abs(step), maxRate * dt);
          cur.openFactor += clampedStep;
          active = true;
        } else {
          cur.openFactor = tgt.openFactor;
        }

        const nextHandle = THREE.MathUtils.damp(cur.handleDeg, tgt.handleDeg, 9.5, dt);
        if (Math.abs(nextHandle - tgt.handleDeg) > 0.08) {
          cur.handleDeg = nextHandle;
          active = true;
        } else {
          cur.handleDeg = tgt.handleDeg;
        }

        const nextExplode = THREE.MathUtils.damp(cur.explode, tgt.explode, 8.5, dt);
        if (Math.abs(nextExplode - tgt.explode) > 0.002) {
          cur.explode = nextExplode;
          active = true;
        } else {
          cur.explode = tgt.explode;
        }

        const nextBandSlip = THREE.MathUtils.damp(cur.bandSlip, tgt.bandSlip, 7.2, dt);
        if (Math.abs(nextBandSlip - tgt.bandSlip) > 0.002) {
          cur.bandSlip = nextBandSlip;
          active = true;
        } else {
          cur.bandSlip = tgt.bandSlip;
        }
      }

      rig.setOpenFactor(cur.openFactor);
      rig.setHandleAngleDeg(cur.handleDeg);
      rig.setExplodeFactor(cur.explode);
      rig.setBandSlipFactor(cur.bandSlip);

      // Smooth camera preset glide
      if (camAnimActiveRef.current && camGoalPosRef.current && camGoalTargetRef.current) {
        const alpha = 1 - Math.exp(-7.5 * dt);
        camera.position.lerp(camGoalPosRef.current, alpha);
        controls.target.lerp(camGoalTargetRef.current, alpha);
        posDelta.subVectors(camera.position, camGoalPosRef.current);
        targetDelta.subVectors(controls.target, camGoalTargetRef.current);
        if (posDelta.lengthSq() < 0.0005 && targetDelta.lengthSq() < 0.0005) {
          camera.position.copy(camGoalPosRef.current);
          controls.target.copy(camGoalTargetRef.current);
          camAnimActiveRef.current = false;
          camGoalPosRef.current = null;
          camGoalTargetRef.current = null;
        } else {
          active = true;
        }
      }

      return active;
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        const simActive = stepSimulation(dt);
        prevCamPos.copy(camera.position);
        controls.update();
        const dampingMoved = prevCamPos.distanceToSquared(camera.position) > 1e-7;

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (disposed) return;
          if (renderDirty || (!isSoftwareGl && (simActive || dampingMoved || turntableRef.current))) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    requestRenderRef.current = requestRender;
    controls.addEventListener('change', requestRender);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, Math.floor(entry.contentRect.width));
        const h = Math.max(1, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        requestRender();
      }
    });
    resizeObserver.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      rig.dispose();
      lizzardTextures.dispose();
      flowTextures.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      rigRef.current = null;
      sceneRef.current = null;
      rendererRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
      lightsRef.current = null;
    };
  }, [triggerOpenClose, triggerHandleToggle, triggerBandSlipToggle]);

  const isLightBackdrop = activeBackdrop.isLight;
  const isOpen = openPct > 30;
  const isHandleLifted = handleDeg >= 105;
  const isBandSlipped = bandSlipPct > 40;

  return (
    <section
      aria-label="Lizzard Spout Lid 3D CAD Studio"
      className="relative w-full rounded-2xl overflow-hidden border border-zinc-800/90 bg-[#0d0f13]"
      style={{ height: 'calc(100vh - 108px)', minHeight: '640px' }}
    >
      <div className="w-full h-full flex">
        {/* Main Full-Bleed 3D Viewport */}
        <div
          ref={containerRef}
          className={`relative flex-1 h-full min-w-0 select-none ${
            effectiveTool === 'pan'
              ? 'cursor-move'
              : 'cursor-grab active:cursor-grabbing'
          }`}
        >
          {webglError && (
            <div className="absolute inset-0 flex items-center justify-center bg-zinc-950 text-zinc-300 text-sm p-6 text-center">
              {webglError}
            </div>
          )}

          {/* Clean Top-Left Title & Static Metadata */}
          <div className="pointer-events-none absolute top-5 left-5 z-10">
            <div
              className={`text-xs font-mono tracking-wide ${
                isLightBackdrop ? 'text-zinc-500' : 'text-zinc-400'
              }`}
            >
              Lizzard Flask · {activeColor.label} Lid · {activeBandColor.label} Band · Ø 68 mm
            </div>
            <h1
              className={`text-xl md:text-2xl font-semibold tracking-tight mt-0.5 ${
                isLightBackdrop ? 'text-zinc-950' : 'text-white'
              }`}
            >
              {handleVariant === 'easy-grip' ? 'Spout Lid Easy Grip' : 'The Spout Lid'}
            </h1>
            <div
              className={`text-xs mt-1 ${
                isLightBackdrop ? 'text-zinc-500' : 'text-zinc-400'
              }`}
            >
              Drag to orbit 360° · Click cap to open · Click handle to lift · Click band to slip off
            </div>
          </div>

          {/* Top-Right Compact Utility Controls */}
          <div className="absolute top-5 right-5 z-10 flex flex-wrap items-center justify-end gap-2">
            <div
              className={`inline-flex items-center rounded-lg border p-0.5 ${
                isLightBackdrop
                  ? 'bg-white border-zinc-300'
                  : 'bg-zinc-900 border-zinc-700'
              }`}
              role="group"
              aria-label="Viewport navigation tool"
            >
              <button
                type="button"
                onClick={() => setToolMode('orbit')}
                title="Orbit 360° (V)"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  effectiveTool === 'orbit'
                    ? 'bg-zinc-950 text-white'
                    : isLightBackdrop
                    ? 'text-zinc-700 hover:text-zinc-950'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                <Orbit className="w-3.5 h-3.5" />
                Orbit
              </button>
              <button
                type="button"
                onClick={() => setToolMode('pan')}
                title="Hand pan tool (H or hold Space)"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  effectiveTool === 'pan'
                    ? 'bg-zinc-950 text-white'
                    : isLightBackdrop
                    ? 'text-zinc-700 hover:text-zinc-950'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                <Hand className="w-3.5 h-3.5" />
                Hand
              </button>
            </div>

            <button
              type="button"
              onClick={() => triggerPreset('hero-34')}
              title="Reset view (R)"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isLightBackdrop
                  ? 'bg-white text-zinc-800 border-zinc-300 hover:border-zinc-500'
                  : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:border-zinc-500'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>

            <button
              type="button"
              onClick={() => setComparePhoto((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                comparePhoto
                  ? 'bg-zinc-950 text-white border-zinc-950'
                  : isLightBackdrop
                  ? 'bg-white text-zinc-800 border-zinc-300 hover:border-zinc-500'
                  : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:border-zinc-500'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              {comparePhoto ? 'Hide Photo' : 'Compare Photo'}
            </button>

            <button
              type="button"
              onClick={handleExportPng}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-zinc-950 text-white border border-zinc-800 hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Camera className="w-3.5 h-3.5" />
              Save PNG
            </button>
          </div>
        </div>

        {/* Optional Side-by-Side Reference Photo Panel */}
        {comparePhoto && (
          <div className="w-[36%] max-w-[440px] h-full border-l border-zinc-200 bg-white flex flex-col items-center justify-center relative shrink-0 p-6">
            <div className="absolute top-5 left-5 text-xs font-mono text-zinc-500">
              {comparePhotoCaption}
            </div>
            <img
              src={comparePhotoUrl}
              alt={comparePhotoCaption}
              referrerPolicy="no-referrer"
              className="max-h-[78%] max-w-full object-contain select-none rounded-lg"
            />
          </div>
        )}
      </div>

      {/* Unified Collapsible Bottom Control Dock (Solid Backing, Zero Viewport Occlusion) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-32px)] max-w-[980px]">
        <div className="bg-[#0B0C10] border border-zinc-800 rounded-xl shadow-2xl overflow-hidden">
          {/* Primary Mechanical Action Row */}
          <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {/* Two-Stage Unscrew & Flip Open / Close & Tighten */}
              <button
                type="button"
                onClick={() => triggerOpenClose()}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isOpen
                    ? 'bg-white text-zinc-950 border-white hover:bg-zinc-200'
                    : 'bg-blue-600 text-white border-blue-500 hover:bg-blue-500'
                }`}
              >
                {isOpen ? 'Close & Tighten' : 'Unscrew & Open'}
              </button>

              {/* Carry Handle Lift / Lower Button (Pick-Up Position!) */}
              <button
                type="button"
                onClick={triggerHandleToggle}
                title="Lift or lower carry handle (G)"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isHandleLifted
                    ? 'bg-zinc-100 text-zinc-950 border-zinc-100 hover:bg-zinc-200'
                    : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:border-zinc-500'
                }`}
              >
                {isHandleLifted ? 'Lower Handle' : 'Lift Handle'}
              </button>

              {/* Interchangeable Silicone Band Slip-Off / Snap-On */}
              <button
                type="button"
                onClick={triggerBandSlipToggle}
                title="Slip interchangeable silicone band off its recessed lid groove (B)"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isBandSlipped
                    ? 'bg-zinc-100 text-zinc-950 border-zinc-100 hover:bg-zinc-200'
                    : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:border-zinc-500'
                }`}
              >
                {isBandSlipped ? 'Snap Band On' : 'Slip Band Off'}
              </button>

              {/* Handle Style Toggle (Easy Grip TPE vs Classic Slim) */}
              <div
                className="inline-flex items-center rounded-lg border border-zinc-800 bg-zinc-950 p-0.5"
                role="group"
                aria-label="Spout lid handle model"
              >
                <button
                  type="button"
                  onClick={() => setHandleVariant('easy-grip')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    handleVariant === 'easy-grip'
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Easy Grip
                </button>
                <button
                  type="button"
                  onClick={() => setHandleVariant('classic')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    handleVariant === 'classic'
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Classic
                </button>
              </div>

              {/* Color Finish Swatches (Dual-tone indicator shows soft TPE inner grip color in Easy Grip mode) */}
              <div
                className="flex flex-wrap items-center gap-1 pl-2 border-l border-zinc-800"
                role="group"
                aria-label="Spout lid color finish"
              >
                {SPOUT_LID_COLORS.map((c) => {
                  const active = c.id === colorId;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setColorId(c.id);
                        if (bandMatchesLid) {
                          setBandColorId(DEFAULT_BAND_FOR_LID[c.id]);
                        }
                        if (
                          handleVariant === 'easy-grip' &&
                          activePreset === 'side-profile'
                        ) {
                          const targetDeg = c.id === 'mint' ? 82 : 54;
                          setHandleDeg(targetDeg);
                          mechTargetRef.current.handleDeg = targetDeg;
                        }
                      }}
                      title={c.label}
                      className={`inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-zinc-800 text-white border-zinc-500'
                          : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-white/25 shrink-0 flex items-center justify-center"
                        style={{ backgroundColor: c.swatchHex }}
                      >
                        {handleVariant === 'easy-grip' && (
                          <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: c.gripHex }}
                          />
                        )}
                      </span>
                      <span className="hidden lg:inline">{c.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Studio Backdrop Switcher */}
              <div className="hidden xl:flex items-center gap-1 pl-2 border-l border-zinc-800">
                {BACKDROPS.map((b) => {
                  const active = b.id === backdropMode;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBackdropMode(b.id)}
                      className={`px-2 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-zinc-800 text-white border-zinc-600'
                          : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                      }`}
                    >
                      {b.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTurntable((t) => !t)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  turntable
                    ? 'bg-blue-600 text-white border-blue-500'
                    : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-600'
                }`}
              >
                <RotateCw className="w-3.5 h-3.5" />
                Spin
              </button>

              <button
                type="button"
                onClick={() => setDockExpanded((e) => !e)}
                aria-label={dockExpanded ? 'Hide controls' : 'Show controls'}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 cursor-pointer whitespace-nowrap shrink-0"
              >
                {dockExpanded ? (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Hide</span>
                  </>
                ) : (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Controls</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Expandable Camera Presets & Precision Sliders */}
          {dockExpanded && (
            <div className="border-t border-zinc-800/90 px-4 py-3 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              {/* Orthogonal & Macro Camera Views */}
              <div className="md:col-span-5 flex flex-wrap items-center gap-1.5">
                {SPOUT_CAM_PRESETS.map((preset) => {
                  const active = activePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => triggerPreset(preset.id)}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                          : 'bg-zinc-950 text-zinc-400 border-zinc-800/90 hover:text-zinc-200 hover:border-zinc-700'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {/* Open Spout (Unscrew -> Flip) Slider */}
              <div className="md:col-span-3 flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                  <span>Open Spout</span>
                  <span className="tabular-nums text-zinc-200">{Math.round(openPct)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={openPct}
                  onChange={(e) => setOpenPct(Number(e.target.value))}
                  aria-label="Unscrew and flip open spout cap"
                  className="studio-scrubber w-full"
                />
              </div>

              {/* Carry Handle Pivot Slider */}
              <div className="md:col-span-2 flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                  <span>Handle</span>
                  <span className="tabular-nums text-zinc-200">{Math.round(handleDeg)}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={165}
                  step={1}
                  value={handleDeg}
                  onChange={(e) => setHandleDeg(Number(e.target.value))}
                  aria-label="Carry handle pivot angle"
                  className="studio-scrubber w-full"
                />
              </div>

              {/* Internal Exploded View Slider */}
              <div className="md:col-span-2 flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                  <span>Explode</span>
                  <span className="tabular-nums text-zinc-200">{Math.round(explodePct)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={explodePct}
                  onChange={(e) => setExplodePct(Number(e.target.value))}
                  aria-label="Explode twist cap and base silicone gasket"
                  className="studio-scrubber w-full"
                />
              </div>

              {/* Independent Interchangeable Silicone Band Mix & Match Strip */}
              <div className="md:col-span-12 pt-2.5 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 mr-1">
                    Band Mix &amp; Match
                  </span>
                  {SILICONE_BAND_COLORS.map((b) => {
                    const active = b.id === bandColorId;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          setBandColorId(b.id);
                          setBandMatchesLid(false);
                        }}
                        title={`Silicone Band: ${b.label}`}
                        className={`w-5 h-5 rounded-full border transition-transform cursor-pointer shrink-0 ${
                          active
                            ? 'border-white scale-110 ring-2 ring-blue-500/80'
                            : 'border-white/25 hover:scale-110'
                        }`}
                        style={{ backgroundColor: b.swatchHex }}
                        aria-label={`Silicone band color ${b.label}`}
                      />
                    );
                  })}
                  <span className="text-[11px] font-mono text-zinc-300 ml-1">
                    {activeBandColor.label}
                  </span>
                </div>
                {!bandMatchesLid && (
                  <button
                    type="button"
                    onClick={() => {
                      setBandMatchesLid(true);
                      setBandColorId(DEFAULT_BAND_FOR_LID[colorId]);
                    }}
                    className="px-2 py-0.5 text-[11px] font-medium rounded bg-zinc-900 text-zinc-300 border border-zinc-700 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Match Lid
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
