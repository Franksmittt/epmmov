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
  Shuffle,
} from 'lucide-react';
import { createFlowLidTextures } from '../three/lizzardBottle/flowLidTextures';
import { createLizzardTextures } from '../three/lizzardBottle/lizzardTextures';
import { loadLizzardLogoImage } from '../three/lizzardBottle/lizzardLogoRelief';
import {
  createLizzardSiliconeBandRig,
  LizzardSiliconeBandRig,
  SILICONE_BAND_COLORS,
  SiliconeBandColorId,
} from '../three/lizzardBottle/siliconeBandGeometry';
import {
  createStandaloneSpoutLid,
  SPOUT_LID_COLORS,
  SpoutLidColorId,
  SpoutLidRig,
} from '../three/lizzardBottle/spoutLidGeometry';

type NavToolMode = 'orbit' | 'pan';
type BackdropMode = 'studio-white' | 'studio-gray' | 'obsidian-dark';
type BandDisplayMode = 'all-colors' | 'on-lid' | 'single' | 'three-pack';

type BandCamPresetId =
  | 'hero-34'
  | 'front-band'
  | 'groove-macro'
  | 'top-down'
  | 'inside-wall';

interface BandCamPreset {
  id: BandCamPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

const BAND_CAM_PRESETS: BandCamPreset[] = [
  {
    id: 'hero-34',
    label: 'Hero 3/4',
    position: [4.2, 6.4, 12.2],
    target: [-0.3, 1.4, 0.0],
  },
  {
    id: 'front-band',
    label: 'Front Relief',
    position: [0.0, 2.2, 13.8],
    target: [0.0, 1.3, 0.0],
  },
  {
    id: 'groove-macro',
    label: 'Groove Macro',
    position: [4.6, 2.4, 7.6],
    target: [0.6, 1.0, 0.0],
  },
  {
    id: 'top-down',
    label: 'Top Down',
    position: [0.0, 16.5, 0.25],
    target: [0.0, 1.2, 0.0],
  },
  {
    id: 'inside-wall',
    label: 'Inside Ring',
    position: [-5.4, -7.8, 9.4],
    target: [0.0, 0.8, 0.0],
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
    fillIntensity: 0.78,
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
    fillIntensity: 0.82,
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
    fillIntensity: 0.86,
    rimIntensity: 1.65,
  },
];

type ThreePackId =
  | 'earth-trio'
  | 'berry-trio'
  | 'blue-trio'
  | 'safari-trio'
  | 'pastel-trio';

const THREE_PACK_SETS: Array<{
  id: ThreePackId;
  label: string;
  colors: [SiliconeBandColorId, SiliconeBandColorId, SiliconeBandColorId];
  refPhoto: string;
}> = [
  {
    id: 'earth-trio',
    label: 'Charcoal · Sky · Olive',
    colors: ['charcoal-slate', 'sky-blue', 'forest-olive'],
    refPhoto: '/assets/aistudio/image_820de04a.png',
  },
  {
    id: 'berry-trio',
    label: 'Plum · Magenta · Blush',
    colors: ['deep-plum', 'hot-magenta', 'blush-pink'],
    refPhoto: '/assets/aistudio/image_edea31c9.png',
  },
  {
    id: 'blue-trio',
    label: 'Ocean · Navy · Black',
    colors: ['ocean-blue', 'deep-navy', 'obsidian-black'],
    refPhoto: '/assets/aistudio/image_25b45d88.png',
  },
  {
    id: 'safari-trio',
    label: 'Black · Sand · Olive',
    colors: ['obsidian-black', 'desert-sand', 'forest-olive'],
    refPhoto: '/assets/aistudio/image_be708b55.png',
  },
  {
    id: 'pastel-trio',
    label: 'Lilac · Mint · Ice White',
    colors: ['soft-lilac', 'mint', 'chalk-white'],
    refPhoto: '/assets/aistudio/image_6f24a91c.png',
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

export const LizzardSiliconeBand3DStudio: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [displayMode, setDisplayMode] = useState<BandDisplayMode>('all-colors');
  const [bandColorId, setBandColorId] = useState<SiliconeBandColorId>('ocean-blue');
  const [lidColorId, setLidColorId] = useState<SpoutLidColorId>('matte-black');
  const [trioId, setTrioId] = useState<ThreePackId>('blue-trio');
  const [backdropMode, setBackdropMode] = useState<BackdropMode>('studio-white');
  const [toolMode, setToolMode] = useState<NavToolMode>('orbit');
  const [spacePanning, setSpacePanning] = useState(false);
  const [activePreset, setActivePreset] = useState<BandCamPresetId>('hero-34');
  const [comparePhoto, setComparePhoto] = useState(false);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [turntable, setTurntable] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Articulation state: slip off recessed lid groove (`on-lid`) or physical elastic stretch (`single`)
  const [slipPct, setSlipPct] = useState(0);
  const [stretchPct, setStretchPct] = useState(0);

  // Imperative Three.js refs
  const singleBandRef = useRef<LizzardSiliconeBandRig | null>(null);
  const trioBandsRef = useRef<LizzardSiliconeBandRig[]>([]);
  const lineupBandsRef = useRef<Array<{ id: SiliconeBandColorId; rig: LizzardSiliconeBandRig }>>([]);
  const spoutLidRef = useRef<SpoutLidRig | null>(null);
  const groupsRef = useRef<{
    allColors: THREE.Group;
    onLid: THREE.Group;
    single: THREE.Group;
    trio: THREE.Group;
  } | null>(null);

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

  const mechTargetRef = useRef({ slip: 0, stretch: 0 });
  const mechCurrentRef = useRef({ slip: 0, stretch: 0 });
  const slipPctRef = useRef(slipPct);
  const stretchPctRef = useRef(stretchPct);
  const displayModeRef = useRef(displayMode);
  slipPctRef.current = slipPct;
  stretchPctRef.current = stretchPct;
  displayModeRef.current = displayMode;

  const camGoalPosRef = useRef<THREE.Vector3 | null>(null);
  const camGoalTargetRef = useRef<THREE.Vector3 | null>(null);
  const camAnimActiveRef = useRef(false);

  const activeBandColor =
    SILICONE_BAND_COLORS.find((c) => c.id === bandColorId) ?? SILICONE_BAND_COLORS[0];
  const activeLidColor =
    SPOUT_LID_COLORS.find((c) => c.id === lidColorId) ?? SPOUT_LID_COLORS[0];
  const activeBackdrop =
    BACKDROPS.find((b) => b.id === backdropMode) ?? BACKDROPS[0];
  const activeTrio =
    THREE_PACK_SETS.find((t) => t.id === trioId) ?? THREE_PACK_SETS[0];
  const effectiveTool: NavToolMode = spacePanning ? 'pan' : toolMode;

  const comparePhotoUrl =
    displayMode === 'three-pack' ? activeTrio.refPhoto : activeBandColor.refPhoto;
  const comparePhotoCaption =
    displayMode === 'three-pack'
      ? `3-Pack Reference (${activeTrio.label})`
      : `${activeBandColor.label} Silicone Band Reference`;

  const triggerSlipToggle = useCallback(() => {
    const next = slipPctRef.current > 40 ? 0 : 100;
    setSlipPct(next);
    mechTargetRef.current.slip = next / 100;
    requestRenderRef.current();
  }, []);

  const triggerStretchToggle = useCallback(() => {
    const next = stretchPctRef.current > 40 ? 0 : 100;
    setStretchPct(next);
    mechTargetRef.current.stretch = next / 100;
    requestRenderRef.current();
  }, []);

  const triggerRandomMixMatch = useCallback(() => {
    const nextLid =
      SPOUT_LID_COLORS[Math.floor(Math.random() * SPOUT_LID_COLORS.length)];
    // Prefer a contrasting silicone band color to showcase mix & match!
    const candidates = SILICONE_BAND_COLORS.filter(
      (b) => b.hex.toLowerCase() !== nextLid.hex.toLowerCase()
    );
    const nextBand = candidates[Math.floor(Math.random() * candidates.length)];
    setLidColorId(nextLid.id);
    setBandColorId(nextBand.id);
    setDisplayMode('on-lid');
  }, []);

  const triggerPreset = useCallback((presetId: BandCamPresetId) => {
    const preset = BAND_CAM_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePreset(presetId);

    if (presetId === 'groove-macro' && displayModeRef.current === 'on-lid') {
      setSlipPct(100);
      mechTargetRef.current.slip = 1;
    }

    let targetPos: [number, number, number] = preset.position;
    let targetLook: [number, number, number] = preset.target;
    if (displayModeRef.current === 'all-colors') {
      if (presetId === 'hero-34') {
        targetPos = [0.0, 5.2, 41.0];
        targetLook = [0.0, 1.35, 0.0];
      } else if (presetId === 'front-band') {
        targetPos = [0.0, 1.85, 42.0];
        targetLook = [0.0, 1.85, 0.0];
      } else if (presetId === 'top-down') {
        targetPos = [0.0, 42.0, 2.5];
        targetLook = [0.0, 1.85, 0.0];
      } else if (presetId === 'groove-macro') {
        targetPos = [12.0, 6.5, 22.0];
        targetLook = [0.0, 1.85, 0.0];
      } else if (presetId === 'inside-wall') {
        targetPos = [-12.0, -14.0, 34.0];
        targetLook = [0.0, 1.5, 0.0];
      }
    }

    if (isSoftwareGlRef.current && cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(...targetPos);
      controlsRef.current.target.set(...targetLook);
      controlsRef.current.update();
      requestRenderRef.current();
      return;
    }

    camGoalPosRef.current = new THREE.Vector3(...targetPos);
    camGoalTargetRef.current = new THREE.Vector3(...targetLook);
    camAnimActiveRef.current = true;
    requestRenderRef.current();
  }, []);

  const handleExportPng = useCallback(() => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    if (!renderer || !scene || !camera) return;
    renderer.render(scene, camera);
    const dataUrl = renderer.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `lizzard-silicone-band-${displayMode}-${bandColorId}.png`;
    a.click();
  }, [bandColorId, displayMode]);

  // Sync display mode visibility & automatic framing live
  useEffect(() => {
    const g = groupsRef.current;
    if (!g) return;
    g.allColors.visible = displayMode === 'all-colors';
    g.onLid.visible = displayMode === 'on-lid';
    g.single.visible = displayMode === 'single';
    g.trio.visible = displayMode === 'three-pack';

    const goalPos =
      displayMode === 'all-colors'
        ? new THREE.Vector3(0.0, 5.2, 41.0)
        : new THREE.Vector3(4.2, 6.4, 12.2);
    const goalTarget =
      displayMode === 'all-colors'
        ? new THREE.Vector3(0.0, 1.35, 0.0)
        : new THREE.Vector3(-0.3, 1.4, 0.0);

    if (isSoftwareGlRef.current && cameraRef.current && controlsRef.current) {
      cameraRef.current.position.copy(goalPos);
      controlsRef.current.target.copy(goalTarget);
      controlsRef.current.update();
    } else {
      camGoalPosRef.current = goalPos;
      camGoalTargetRef.current = goalTarget;
      camAnimActiveRef.current = true;
    }

    requestRenderRef.current();
  }, [displayMode]);

  // Sync colors live (and gently highlight the selected band in All 13 Colors mode)
  useEffect(() => {
    singleBandRef.current?.applyColor(activeBandColor);
    spoutLidRef.current?.applyBandColor(activeBandColor);
    lineupBandsRef.current.forEach(({ id, rig }) => {
      const selected = id === activeBandColor.id;
      rig.root.position.z = selected ? 0.9 : 0;
      const s = selected ? 1.07 : 1.0;
      rig.root.scale.set(s, s, s);
    });
    requestRenderRef.current();
  }, [activeBandColor]);

  useEffect(() => {
    spoutLidRef.current?.applyColor(activeLidColor);
    requestRenderRef.current();
  }, [activeLidColor]);

  useEffect(() => {
    const rigs = trioBandsRef.current;
    activeTrio.colors.forEach((cid, i) => {
      const spec = SILICONE_BAND_COLORS.find((c) => c.id === cid);
      if (spec && rigs[i]) rigs[i].applyColor(spec);
    });
    requestRenderRef.current();
  }, [activeTrio]);

  useEffect(() => {
    mechTargetRef.current.slip = slipPct / 100;
    requestRenderRef.current();
  }, [slipPct]);

  useEffect(() => {
    mechTargetRef.current.stretch = stretchPct / 100;
    requestRenderRef.current();
  }, [stretchPct]);

  useEffect(() => {
    turntableRef.current = turntable;
    if (controlsRef.current && !isSoftwareGlRef.current) {
      controlsRef.current.autoRotate = turntable;
    }
    requestRenderRef.current();
  }, [turntable]);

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

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    if (effectiveTool === 'pan') {
      controls.mouseButtons = {
        LEFT: THREE.MOUSE.PAN,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.ROTATE,
      };
      controls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };
    } else {
      controls.mouseButtons = {
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN,
      };
      controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
    }
  }, [effectiveTool]);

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
      } else if (e.key === 'b' || e.key === 'B') {
        if (displayModeRef.current === 'on-lid') triggerSlipToggle();
        else if (displayModeRef.current === 'single') triggerStretchToggle();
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
  }, [triggerSlipToggle, triggerStretchToggle, triggerPreset]);

  // Mount Three.js scene cleanly once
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
        err instanceof Error ? err.message : 'Unable to initialize 3D Silicone Band viewport.'
      );
      return;
    }

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.AgXToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    if (!isSoftwareGl) renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.outline = 'none';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f6f7f9');
    sceneRef.current = scene;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 1.05;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      34,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      160
    );
    camera.position.set(0.0, 5.2, 41.0);
    cameraRef.current = camera;

    const keyLight = new THREE.DirectionalLight(0xfffaf2, 2.65);
    keyLight.position.set(8.5, 12.5, 11.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 36;
      keyLight.shadow.camera.left = -9;
      keyLight.shadow.camera.right = 9;
      keyLight.shadow.camera.top = 9;
      keyLight.shadow.camera.bottom = -9;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.025;
      keyLight.shadow.radius = 3.5;
    }
    scene.add(keyLight);

    scene.add(new THREE.HemisphereLight(0xeef3fa, 0x262932, 0.74));

    const fillLight = new THREE.DirectionalLight(0xdce8fa, 0.78);
    fillLight.position.set(-10.5, 6.2, 8.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf2f6ff, 1.18);
    rimLight.position.set(-6.5, 8.8, -11.5);
    scene.add(rimLight);

    const underLight = new THREE.DirectionalLight(0xe6ecf5, 0.96);
    underLight.position.set(3.5, -11.5, 5.5);
    scene.add(underLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const topStrip = new THREE.RectAreaLight(0xffffff, 2.25, 9.0, 4.2);
      topStrip.position.set(1.5, 11.5, 4.5);
      topStrip.lookAt(0, 1.5, 0);
      scene.add(topStrip);

      const frontGrazing = new THREE.RectAreaLight(0xf4f7ff, 1.65, 3.0, 7.5);
      frontGrazing.position.set(-8.5, 3.5, 6.5);
      frontGrazing.lookAt(0, 1.4, 0);
      scene.add(frontGrazing);
    }

    lightsRef.current = { key: keyLight, fill: fillLight, rim: rimLight };

    const maxAniso = isSoftwareGl ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const lizzardTextures = createLizzardTextures(maxAniso);
    const flowTextures = createFlowLidTextures(maxAniso);

    // Mode 0: All 13 Official Band Colors Studio Gallery Wall (5 + 4 + 4 neat tiers)
    const allColorsGroup = new THREE.Group();
    allColorsGroup.visible = true;
    const lineupEntries: Array<{ id: SiliconeBandColorId; rig: LizzardSiliconeBandRig }> = [];
    const rowCounts = [5, 4, 4];
    const rowYs = [5.1, 1.85, -1.4];
    let colorCursor = 0;
    rowCounts.forEach((count, rowIdx) => {
      const dx = 7.9;
      const startX = -((count - 1) * dx) / 2;
      for (let col = 0; col < count && colorCursor < SILICONE_BAND_COLORS.length; col++) {
        const spec = SILICONE_BAND_COLORS[colorCursor++];
        const rig = createLizzardSiliconeBandRig(lizzardTextures, spec);
        rig.root.position.set(startX + col * dx, rowYs[rowIdx], 0);
        rig.root.rotation.x = 0.34; // slight forward presentation tilt to reveal both embossed face & thick rounded rim
        lineupEntries.push({ id: spec.id, rig });
        allColorsGroup.add(rig.root);
      }
    });
    lineupBandsRef.current = lineupEntries;
    scene.add(allColorsGroup);

    // Mode 1: Mounted on Spout Lid (real machined recessed groove + removable silicone band!)
    const onLidGroup = new THREE.Group();
    onLidGroup.visible = false;
    const initialBandSpec =
      SILICONE_BAND_COLORS.find((c) => c.id === 'ocean-blue') ?? SILICONE_BAND_COLORS[0];
    const spoutRig = createStandaloneSpoutLid(
      lizzardTextures,
      flowTextures,
      SPOUT_LID_COLORS[0],
      'easy-grip'
    );
    spoutRig.applyBandColor(initialBandSpec);
    spoutLidRef.current = spoutRig;
    onLidGroup.add(spoutRig.root);
    scene.add(onLidGroup);

    // Mode 2: Single Standalone Stretchable Silicone Band
    const singleGroup = new THREE.Group();
    singleGroup.visible = false;
    const singleRig = createLizzardSiliconeBandRig(lizzardTextures, initialBandSpec);
    singleRig.root.position.y = 1.4;
    singleBandRef.current = singleRig;
    singleGroup.add(singleRig.root);
    scene.add(singleGroup);

    // Mode 3: 3-Pack Stacked Mix-and-Match Silicone Bands
    const trioGroup = new THREE.Group();
    trioGroup.visible = false;
    const trioRigs: LizzardSiliconeBandRig[] = [];
    const defaultTrio =
      THREE_PACK_SETS.find((t) => t.id === 'blue-trio') ?? THREE_PACK_SETS[0];
    const trioYOffsets = [2.95, 1.45, -0.05];
    defaultTrio.colors.forEach((cid, idx) => {
      const spec = SILICONE_BAND_COLORS.find((c) => c.id === cid) ?? SILICONE_BAND_COLORS[0];
      const rig = createLizzardSiliconeBandRig(lizzardTextures, spec);
      rig.root.position.y = trioYOffsets[idx];
      rig.root.rotation.y = idx * 0.28; // natural staggered retail presentation
      trioRigs.push(rig);
      trioGroup.add(rig.root);
    });
    trioBandsRef.current = trioRigs;
    scene.add(trioGroup);

    groupsRef.current = {
      allColors: allColorsGroup,
      onLid: onLidGroup,
      single: singleGroup,
      trio: trioGroup,
    };

    let disposed = false;
    loadLizzardLogoImage()
      .then((img) => {
        if (disposed || spoutLidRef.current !== spoutRig) return;
        spoutRig.setLogoFromImage(img, maxAniso);
        requestRenderRef.current();
      })
      .catch(() => {});

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0.0, 1.35, 0.0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.068;
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.panSpeed = 1.0;
    controls.minDistance = 4.0;
    controls.maxDistance = 68.0;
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

    // Direct 3D Click: click the silicone band to Slip Off / Snap On (on-lid) or Stretch (single)!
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

      if (displayModeRef.current === 'all-colors') {
        for (const entry of lineupEntries) {
          if (raycaster.intersectObject(entry.rig.root, true).length > 0) {
            setBandColorId(entry.id);
            return;
          }
        }
      } else if (displayModeRef.current === 'on-lid') {
        const hitBand = raycaster.intersectObject(spoutRig.hitTargets.siliconeBand, true);
        if (hitBand.length > 0) {
          triggerSlipToggle();
          return;
        }
      } else if (displayModeRef.current === 'single') {
        const hitSingle = raycaster.intersectObject(singleRig.root, true);
        if (hitSingle.length > 0) {
          triggerStretchToggle();
          return;
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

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
        cur.slip = tgt.slip;
        cur.stretch = tgt.stretch;
      } else {
        const nextSlip = THREE.MathUtils.damp(cur.slip, tgt.slip, 6.2, dt);
        if (Math.abs(nextSlip - tgt.slip) > 0.0015) {
          cur.slip = nextSlip;
          active = true;
        } else {
          cur.slip = tgt.slip;
        }

        const nextStretch = THREE.MathUtils.damp(cur.stretch, tgt.stretch, 8.0, dt);
        if (Math.abs(nextStretch - tgt.stretch) > 0.0015) {
          cur.stretch = nextStretch;
          active = true;
        } else {
          cur.stretch = tgt.stretch;
        }
      }

      spoutRig.setBandSlipFactor(cur.slip);
      singleRig.setStretchFactor(cur.stretch);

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

    if (!isSoftwareGl) renderer.compile(scene, camera);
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
      spoutRig.dispose();
      singleRig.dispose();
      trioRigs.forEach((r) => r.dispose());
      lineupEntries.forEach((e) => e.rig.dispose());
      lizzardTextures.dispose();
      flowTextures.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      spoutLidRef.current = null;
      singleBandRef.current = null;
      trioBandsRef.current = [];
      lineupBandsRef.current = [];
      groupsRef.current = null;
      sceneRef.current = null;
      rendererRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
      lightsRef.current = null;
    };
  }, [triggerSlipToggle, triggerStretchToggle]);

  const isLightBackdrop = activeBackdrop.isLight;
  const isBandSlipped = slipPct > 40;
  const isStretched = stretchPct > 40;

  return (
    <section
      aria-label="Lizzard Silicone Band 3D Mix & Match Studio"
      className="relative w-full rounded-2xl overflow-hidden border border-zinc-800/90 bg-[#0d0f13]"
      style={{ height: 'calc(100vh - 108px)', minHeight: '640px' }}
    >
      <div className="w-full h-full flex">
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
              {displayMode === 'all-colors'
                ? `Complete Lineup · ${SILICONE_BAND_COLORS.length} Official Colors · Selected: ${activeBandColor.label}`
                : displayMode === 'on-lid'
                ? `${activeLidColor.label} Lid · ${activeBandColor.label} Band · Ø 68.7 mm`
                : displayMode === 'three-pack'
                ? `Lizzard 3-Pack · ${activeTrio.label}`
                : `Lizzard Silicone Band · ${activeBandColor.label} · 10.6 mm`}
            </div>
            <h1
              className={`text-xl md:text-2xl font-semibold tracking-tight mt-0.5 ${
                isLightBackdrop ? 'text-zinc-950' : 'text-white'
              }`}
            >
              Interchangeable Silicone Band
            </h1>
            <div
              className={`text-xs mt-1 ${
                isLightBackdrop ? 'text-zinc-500' : 'text-zinc-400'
              }`}
            >
              {displayMode === 'all-colors'
                ? 'Click any band to highlight its reference photo · Orbit 360° or switch to On Lid / Single Band'
                : displayMode === 'on-lid'
                ? 'Click silicone band to slip off lid groove · Mix & match any lid + band color'
                : displayMode === 'single'
                ? 'Drag to inspect 360° inside & out · Click band to test elastic stretch'
                : 'Drag to inspect 3-pack stack 360° · Switch between all 5 official 3-packs below'}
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

      {/* Unified Collapsible Bottom Control Dock */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-32px)] max-w-[1020px]">
        <div className="bg-[#0B0C10] border border-zinc-800 rounded-xl shadow-2xl overflow-hidden">
          {/* Primary Row: Display Mode, Primary Action, Mix & Match Shuffle, Backdrops, Spin */}
          <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {/* 4 Inspection Modes: All 13 Colors / Mounted on Lid / Single Band / 3-Pack */}
              <div
                className="inline-flex items-center rounded-lg border border-zinc-800 bg-zinc-950 p-0.5"
                role="group"
                aria-label="Silicone band display mode"
              >
                <button
                  type="button"
                  onClick={() => setDisplayMode('all-colors')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    displayMode === 'all-colors'
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  All 13 Colors
                </button>
                <button
                  type="button"
                  onClick={() => setDisplayMode('on-lid')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    displayMode === 'on-lid'
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  On Lid
                </button>
                <button
                  type="button"
                  onClick={() => setDisplayMode('single')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    displayMode === 'single'
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Single Band
                </button>
                <button
                  type="button"
                  onClick={() => setDisplayMode('three-pack')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    displayMode === 'three-pack'
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  3-Pack Stack
                </button>
              </div>

              {/* Context-aware mechanical CTA */}
              {displayMode === 'on-lid' && (
                <>
                  <button
                    type="button"
                    onClick={triggerSlipToggle}
                    title="Slip silicone band off lid groove (B)"
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isBandSlipped
                        ? 'bg-white text-zinc-950 border-white hover:bg-zinc-200'
                        : 'bg-blue-600 text-white border-blue-500 hover:bg-blue-500'
                    }`}
                  >
                    {isBandSlipped ? 'Snap Band On' : 'Slip Band Off'}
                  </button>
                  <button
                    type="button"
                    onClick={triggerRandomMixMatch}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-zinc-900 text-zinc-200 border border-zinc-700 hover:border-zinc-500 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    Mix &amp; Match
                  </button>
                </>
              )}

              {displayMode === 'single' && (
                <button
                  type="button"
                  onClick={triggerStretchToggle}
                  title="Test silicone band elasticity (B)"
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isStretched
                      ? 'bg-white text-zinc-950 border-white hover:bg-zinc-200'
                      : 'bg-blue-600 text-white border-blue-500 hover:bg-blue-500'
                  }`}
                >
                  {isStretched ? 'Relax Band' : 'Stretch Band'}
                </button>
              )}

              {displayMode === 'three-pack' && (
                <span className="text-xs font-mono text-zinc-400 px-1">
                  5 Official 3-Packs
                </span>
              )}

              {/* Studio Backdrop Switcher */}
              <div className="hidden lg:flex items-center gap-1 pl-2 border-l border-zinc-800">
                {BACKDROPS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBackdropMode(b.id)}
                    className={`px-2 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      b.id === backdropMode
                        ? 'bg-zinc-800 text-white border-zinc-600'
                        : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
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

          {/* Expandable Mix & Match Color Swatches, Camera Presets & Kinematics Sliders */}
          {dockExpanded && (
            <div className="border-t border-zinc-800/90 px-4 py-3 space-y-3">
              {/* Row 1: All 13 Official Band Colors (+ Lid Swatches) OR All 5 Official 3-Pack Sets */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                {displayMode === 'three-pack' ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-mono text-zinc-500 mr-1">3-PACK</span>
                    {THREE_PACK_SETS.map((pack) => {
                      const active = pack.id === trioId;
                      return (
                        <button
                          key={pack.id}
                          type="button"
                          onClick={() => setTrioId(pack.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                              : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                          }`}
                        >
                          <span className="inline-flex items-center -space-x-1">
                            {pack.colors.map((cid) => {
                              const spec = SILICONE_BAND_COLORS.find((c) => c.id === cid);
                              return (
                                <span
                                  key={cid}
                                  className="w-2.5 h-2.5 rounded-full border border-black/40 shrink-0"
                                  style={{ backgroundColor: spec?.swatchHex ?? '#444' }}
                                />
                              );
                            })}
                          </span>
                          <span>{pack.label}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-mono text-zinc-500 mr-1">
                      BAND ({SILICONE_BAND_COLORS.length})
                    </span>
                    {SILICONE_BAND_COLORS.map((c) => {
                      const active = c.id === bandColorId;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setBandColorId(c.id)}
                          title={`${c.label} Silicone Band`}
                          className={`inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-zinc-800 text-white border-zinc-400'
                              : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-white/25 shrink-0"
                            style={{ backgroundColor: c.swatchHex }}
                          />
                          <span className={active ? 'inline' : 'hidden xl:inline'}>
                            {c.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {displayMode === 'on-lid' && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-mono text-zinc-500 mr-1">LID</span>
                    {SPOUT_LID_COLORS.map((c) => {
                      const active = c.id === lidColorId;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setLidColorId(c.id)}
                          title={`${c.label} Spout Lid`}
                          className={`inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-zinc-800 text-white border-zinc-400'
                              : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-white/25 shrink-0"
                            style={{ backgroundColor: c.swatchHex }}
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Row 2: Camera Presets + Precision Slip/Stretch Slider */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center pt-1 border-t border-zinc-800/60">
                <div className="md:col-span-7 flex flex-wrap items-center gap-1.5">
                  {BAND_CAM_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => triggerPreset(preset.id)}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        activePreset === preset.id
                          ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                          : 'bg-zinc-950 text-zinc-400 border-zinc-800/90 hover:text-zinc-200 hover:border-zinc-700'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {displayMode === 'on-lid' && (
                  <div className="md:col-span-5 flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                      <span>Slip Band Off Groove</span>
                      <span className="tabular-nums text-zinc-200">{Math.round(slipPct)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={slipPct}
                      onChange={(e) => setSlipPct(Number(e.target.value))}
                      aria-label="Slip silicone band off lid groove"
                      className="studio-scrubber w-full"
                    />
                  </div>
                )}

                {displayMode === 'single' && (
                  <div className="md:col-span-5 flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                      <span>Elastic Silicone Stretch</span>
                      <span className="tabular-nums text-zinc-200">{Math.round(stretchPct)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={stretchPct}
                      onChange={(e) => setStretchPct(Number(e.target.value))}
                      aria-label="Elastic silicone band stretch"
                      className="studio-scrubber w-full"
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
