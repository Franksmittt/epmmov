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
import {
  createLizzardBottle,
  LIZZARD_FINISHES,
  LizzardBottleRig,
  LizzardFinishSpec,
} from '../three/lizzardBottle/lizzardBottleGeometry';
import { loadLizzardLogoImage } from '../three/lizzardBottle/lizzardLogoRelief';
import { createLizzardTextures } from '../three/lizzardBottle/lizzardTextures';
import {
  BUMPER_REF_PHOTO,
  createLizzardSiliconeBumperRig,
  DEFAULT_SILICONE_BUMPER_DIMS,
  LizzardSiliconeBumperRig,
  SILICONE_BUMPER_COLORS,
  SiliconeBumperColorId,
} from '../three/lizzardBottle/siliconeBumperGeometry';

type NavToolMode = 'orbit' | 'pan';
type BackdropMode = 'studio-white' | 'studio-gray' | 'obsidian-dark';
type BumperDisplayMode = 'on-flask' | 'standalone';

type BumperCamPresetId =
  | 'photo-match'
  | 'hero-34'
  | 'logo-macro'
  | 'inside-cup'
  | 'underside';

interface BumperCamPreset {
  id: BumperCamPresetId;
  label: string;
  onFlaskPos: [number, number, number];
  onFlaskTarget: [number, number, number];
  standalonePos: [number, number, number];
  standaloneTarget: [number, number, number];
}

const BUMPER_CAM_PRESETS: BumperCamPreset[] = [
  {
    id: 'photo-match',
    label: 'Photo Match',
    onFlaskPos: [0.0, 1.35, 5.15],
    onFlaskTarget: [0.0, 0.88, 0.0],
    standalonePos: [0.0, 1.10, 4.45],
    standaloneTarget: [0.0, 0.62, 0.0],
  },
  {
    id: 'hero-34',
    label: 'Hero 3/4',
    onFlaskPos: [4.2, 3.8, 9.6],
    onFlaskTarget: [0.0, 2.35, 0.0],
    standalonePos: [2.25, 2.25, 3.95],
    standaloneTarget: [0.0, 0.58, 0.0],
  },
  {
    id: 'logo-macro',
    label: 'Logo Macro',
    onFlaskPos: [0.95, 1.02, 3.15],
    onFlaskTarget: [0.0, 0.68, 0.25],
    standalonePos: [0.95, 1.02, 3.05],
    standaloneTarget: [0.0, 0.72, 0.25],
  },
  {
    id: 'inside-cup',
    label: 'Inside Cup',
    onFlaskPos: [2.1, 3.6, 5.6],
    onFlaskTarget: [0.0, 0.15, 0.0],
    standalonePos: [0.0, 3.75, 2.85],
    standaloneTarget: [0.0, 0.48, 0.0],
  },
  {
    id: 'underside',
    label: 'Underside',
    onFlaskPos: [1.6, -3.1, 4.4],
    onFlaskTarget: [0.0, 0.15, 0.0],
    standalonePos: [1.5, -2.95, 3.4],
    standaloneTarget: [0.0, 0.35, 0.0],
  },
];

/** Photo-matched cool light grey flask finish matching `/assets/aistudio/image_4ff15436.png` */
const PHOTO_COOL_GREY_FINISH: LizzardFinishSpec = {
  id: 'sage-mist',
  label: 'Cool Grey',
  swatchHex: '#b4b7bc',
  bodyColor: '#b4b7bc',
  bodyMetalness: 0.05,
  bodyRoughness: 0.44,
  bodyClearcoat: 0.08,
  capColor: '#b4b7bc',
  capRoughness: 0.44,
  capMetalness: 0.04,
  defaultHandleDeg: 4,
};

const BUMPER_FLASK_OPTIONS: Array<{ key: string; spec: LizzardFinishSpec }> = [
  { key: 'cool-grey', spec: PHOTO_COOL_GREY_FINISH },
  ...LIZZARD_FINISHES.map((spec) => ({ key: spec.id, spec })),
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
    envIntensity: 0.78,
    exposure: 1.02,
    keyIntensity: 2.35,
    fillIntensity: 0.56,
    rimIntensity: 1.05,
  },
  {
    id: 'studio-gray',
    label: 'Neutral Slate',
    bgHex: '#252830',
    isLight: false,
    envIntensity: 0.90,
    exposure: 1.08,
    keyIntensity: 2.55,
    fillIntensity: 0.65,
    rimIntensity: 1.35,
  },
  {
    id: 'obsidian-dark',
    label: 'Obsidian',
    bgHex: '#0d0f13',
    isLight: false,
    envIntensity: 1.00,
    exposure: 1.12,
    keyIntensity: 2.75,
    fillIntensity: 0.72,
    rimIntensity: 1.55,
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

function createContactShadowTexture(): THREE.CanvasTexture {
  const N = 256;
  const c = document.createElement('canvas');
  c.width = N;
  c.height = N;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(N / 2, N / 2, N * 0.08, N / 2, N / 2, N * 0.48);
  grad.addColorStop(0, 'rgba(10, 12, 18, 0.36)');
  grad.addColorStop(0.55, 'rgba(10, 12, 18, 0.16)');
  grad.addColorStop(1, 'rgba(10, 12, 18, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, N, N);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const LizzardBumper3DStudio: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [displayMode, setDisplayMode] = useState<BumperDisplayMode>('on-flask');
  const [bumperColorId, setBumperColorId] = useState<SiliconeBumperColorId>('black');
  const [flaskKey, setFlaskKey] = useState<string>('cool-grey');
  const [backdropMode, setBackdropMode] = useState<BackdropMode>('studio-white');
  const [toolMode, setToolMode] = useState<NavToolMode>('orbit');
  const [spacePanning, setSpacePanning] = useState(false);
  const [activePreset, setActivePreset] = useState<BumperCamPresetId>('photo-match');
  const [comparePhoto, setComparePhoto] = useState(false);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [turntable, setTurntable] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Articulation state: Slip Bumper Off Flask (on-flask) or Flex Silicone Cup (standalone)
  const [slipPct, setSlipPct] = useState(0);
  const [flexPct, setFlexPct] = useState(0);

  // Imperative Three.js refs
  const flaskRigRef = useRef<LizzardBottleRig | null>(null);
  const mountedBumperRef = useRef<LizzardSiliconeBumperRig | null>(null);
  const standaloneBumperRef = useRef<LizzardSiliconeBumperRig | null>(null);
  const groupsRef = useRef<{
    onFlask: THREE.Group;
    standalone: THREE.Group;
    contactShadow: THREE.Mesh;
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

  const mechTargetRef = useRef({ slip: 0, flex: 0 });
  const mechCurrentRef = useRef({ slip: 0, flex: 0 });
  const slipPctRef = useRef(slipPct);
  const flexPctRef = useRef(flexPct);
  const displayModeRef = useRef(displayMode);
  const activePresetRef = useRef(activePreset);
  slipPctRef.current = slipPct;
  flexPctRef.current = flexPct;
  displayModeRef.current = displayMode;
  activePresetRef.current = activePreset;

  const camGoalPosRef = useRef<THREE.Vector3 | null>(null);
  const camGoalTargetRef = useRef<THREE.Vector3 | null>(null);
  const camAnimActiveRef = useRef(false);

  const activeBumperColor =
    SILICONE_BUMPER_COLORS.find((c) => c.id === bumperColorId) ?? SILICONE_BUMPER_COLORS[0];
  const activeFlaskOption =
    BUMPER_FLASK_OPTIONS.find((f) => f.key === flaskKey) ?? BUMPER_FLASK_OPTIONS[0];
  const activeBackdrop =
    BACKDROPS.find((b) => b.id === backdropMode) ?? BACKDROPS[0];
  const effectiveTool: NavToolMode = spacePanning ? 'pan' : toolMode;

  const triggerSlipToggle = useCallback(() => {
    const next = slipPctRef.current > 40 ? 0 : 100;
    setSlipPct(next);
    mechTargetRef.current.slip = next / 100;
    requestRenderRef.current();
  }, []);

  const triggerFlexToggle = useCallback(() => {
    const next = flexPctRef.current > 40 ? 0 : 100;
    setFlexPct(next);
    mechTargetRef.current.flex = next / 100;
    requestRenderRef.current();
  }, []);

  const triggerRandomMixMatch = useCallback(() => {
    const nextFlask =
      BUMPER_FLASK_OPTIONS[Math.floor(Math.random() * BUMPER_FLASK_OPTIONS.length)];
    const candidates = SILICONE_BUMPER_COLORS.filter(
      (b) => b.swatchHex.toLowerCase() !== nextFlask.spec.swatchHex.toLowerCase()
    );
    const nextBumper = candidates[Math.floor(Math.random() * candidates.length)];
    setFlaskKey(nextFlask.key);
    setBumperColorId(nextBumper.id);
    setDisplayMode('on-flask');
  }, []);

  const triggerPreset = useCallback((presetId: BumperCamPresetId, modeOverride?: BumperDisplayMode) => {
    const preset = BUMPER_CAM_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePreset(presetId);

    const mode = modeOverride ?? displayModeRef.current;
    if (presetId === 'inside-cup' && mode === 'on-flask') {
      setSlipPct(100);
      mechTargetRef.current.slip = 1;
    } else if ((presetId === 'photo-match' || presetId === 'logo-macro') && mode === 'on-flask') {
      setSlipPct(0);
      mechTargetRef.current.slip = 0;
    }

    const pos = mode === 'standalone' ? preset.standalonePos : preset.onFlaskPos;
    const tgt = mode === 'standalone' ? preset.standaloneTarget : preset.onFlaskTarget;

    if (isSoftwareGlRef.current && cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(...pos);
      controlsRef.current.target.set(...tgt);
      controlsRef.current.update();
      requestRenderRef.current();
      return;
    }

    camGoalPosRef.current = new THREE.Vector3(...pos);
    camGoalTargetRef.current = new THREE.Vector3(...tgt);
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
    a.download = `lizzard-bumper-${displayMode}-${bumperColorId}.png`;
    a.click();
  }, [bumperColorId, displayMode]);

  // Sync display mode visibility & smooth camera framing
  useEffect(() => {
    const g = groupsRef.current;
    if (!g) return;
    g.onFlask.visible = displayMode === 'on-flask';
    g.standalone.visible = displayMode === 'standalone';
    g.contactShadow.position.y =
      displayMode === 'on-flask' ? -DEFAULT_SILICONE_BUMPER_DIMS.soleThickness - 0.008 : -0.008;

    triggerPreset(activePresetRef.current, displayMode);
  }, [displayMode, triggerPreset]);

  // Sync bumper & flask colors live
  useEffect(() => {
    mountedBumperRef.current?.applyColor(activeBumperColor);
    standaloneBumperRef.current?.applyColor(activeBumperColor);
    requestRenderRef.current();
  }, [activeBumperColor]);

  useEffect(() => {
    flaskRigRef.current?.applyFinish(activeFlaskOption.spec);
    requestRenderRef.current();
  }, [activeFlaskOption]);

  useEffect(() => {
    mechTargetRef.current.slip = slipPct / 100;
    requestRenderRef.current();
  }, [slipPct]);

  useEffect(() => {
    mechTargetRef.current.flex = flexPct / 100;
    requestRenderRef.current();
  }, [flexPct]);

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
    const g = groupsRef.current;
    if (!scene || !renderer || !lights) return;
    scene.background = new THREE.Color(activeBackdrop.bgHex);
    scene.environmentIntensity = activeBackdrop.envIntensity;
    renderer.toneMappingExposure = activeBackdrop.exposure;
    lights.key.intensity = activeBackdrop.keyIntensity;
    lights.fill.intensity = activeBackdrop.fillIntensity;
    lights.rim.intensity = activeBackdrop.rimIntensity;
    if (g) {
      g.contactShadow.visible = activeBackdrop.isLight;
    }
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
        if (displayModeRef.current === 'on-flask') triggerSlipToggle();
        else triggerFlexToggle();
      } else if (e.key === 'r' || e.key === 'R') {
        triggerPreset('photo-match');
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
  }, [triggerSlipToggle, triggerFlexToggle, triggerPreset]);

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
        err instanceof Error ? err.message : 'Unable to initialize 3D Silicone Bumper viewport.'
      );
      return;
    }

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.AgXToneMapping;
    renderer.toneMappingExposure = 1.02;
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
    scene.environmentIntensity = 0.78;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      34,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.08,
      100
    );
    camera.position.set(0.0, 1.35, 5.15);
    cameraRef.current = camera;

    const keyLight = new THREE.DirectionalLight(0xfffaf2, 2.35);
    keyLight.position.set(6.5, 10.5, 9.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 30;
      keyLight.shadow.camera.left = -5;
      keyLight.shadow.camera.right = 5;
      keyLight.shadow.camera.top = 7;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.015;
      keyLight.shadow.radius = 3.2;
    }
    scene.add(keyLight);

    scene.add(new THREE.HemisphereLight(0xeef3fa, 0x1b1d24, 0.44));

    const fillLight = new THREE.DirectionalLight(0xdce8fa, 0.56);
    fillLight.position.set(-7.5, 4.8, 6.8);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf2f6ff, 1.05);
    rimLight.position.set(-5.0, 6.2, -9.5);
    scene.add(rimLight);

    const underLight = new THREE.DirectionalLight(0xe6ecf5, 0.42);
    underLight.position.set(2.5, -8.5, 4.5);
    scene.add(underLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const topStrip = new THREE.RectAreaLight(0xffffff, 1.45, 6.5, 3.2);
      topStrip.position.set(1.2, 8.5, 3.5);
      topStrip.lookAt(0, 0.8, 0);
      scene.add(topStrip);

      const frontGrazing = new THREE.RectAreaLight(0xf4f7ff, 1.15, 2.2, 5.2);
      frontGrazing.position.set(-6.0, 2.2, 3.4);
      frontGrazing.lookAt(0, 0.72, 0);
      scene.add(frontGrazing);
    }

    lightsRef.current = { key: keyLight, fill: fillLight, rim: rimLight };

    const maxAniso = isSoftwareGl ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const lizzardTextures = createLizzardTextures(maxAniso);

    // Subtle soft radial studio contact shadow plane directly beneath the bumper base
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(3.4, 3.4);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -DEFAULT_SILICONE_BUMPER_DIMS.soleThickness - 0.008;
    scene.add(contactShadow);

    const initialBumperSpec =
      SILICONE_BUMPER_COLORS.find((c) => c.id === 'black') ?? SILICONE_BUMPER_COLORS[0];

    // Mode 1: Mounted on real 3D Lizzard Flask (snugly seated at y = -soleThickness so flask base rests on sole!)
    const onFlaskGroup = new THREE.Group();
    const flaskRig = createLizzardBottle(lizzardTextures, PHOTO_COOL_GREY_FINISH);
    flaskRigRef.current = flaskRig;
    onFlaskGroup.add(flaskRig.root);

    const mountedBumper = createLizzardSiliconeBumperRig(
      initialBumperSpec,
      DEFAULT_SILICONE_BUMPER_DIMS,
      maxAniso
    );
    mountedBumper.root.position.y = -DEFAULT_SILICONE_BUMPER_DIMS.soleThickness;
    mountedBumperRef.current = mountedBumper;
    onFlaskGroup.add(mountedBumper.root);
    scene.add(onFlaskGroup);

    // Mode 2: Standalone Protective Silicone Bumper Cup (360° inside & underside inspection!)
    const standaloneGroup = new THREE.Group();
    standaloneGroup.visible = false;
    const standaloneBumper = createLizzardSiliconeBumperRig(
      initialBumperSpec,
      DEFAULT_SILICONE_BUMPER_DIMS,
      maxAniso
    );
    standaloneBumperRef.current = standaloneBumper;
    standaloneGroup.add(standaloneBumper.root);
    scene.add(standaloneGroup);

    groupsRef.current = {
      onFlask: onFlaskGroup,
      standalone: standaloneGroup,
      contactShadow,
    };

    // Upgrade both flask embossed logo & bumper debossed shield crest directly from official Lizzard emblem!
    let disposed = false;
    loadLizzardLogoImage()
      .then((img) => {
        if (disposed) return;
        flaskRig.setEmbossedLogoFromImage(img, maxAniso);
        mountedBumper.setDebossedLogoFromImage(img, maxAniso);
        standaloneBumper.setDebossedLogoFromImage(img, maxAniso);
        requestRenderRef.current();
      })
      .catch(() => {});

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0.0, 0.88, 0.0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.068;
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.panSpeed = 1.0;
    controls.minDistance = 2.0;
    controls.maxDistance = 22.0;
    controls.minPolarAngle = 0;
    controls.maxPolarAngle = Math.PI;
    controls.autoRotate = false;
    controls.autoRotateSpeed = 1.55;
    controls.update();
    controlsRef.current = controls;

    const onControlStart = () => {
      camGoalPosRef.current = null;
      camGoalTargetRef.current = null;
      camAnimActiveRef.current = false;
    };
    controls.addEventListener('start', onControlStart);

    // Direct 3D Click: click the bumper to Slip Off / Snap On (on-flask) or Flex (standalone)!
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

      if (displayModeRef.current === 'on-flask') {
        if (raycaster.intersectObject(mountedBumper.hitTarget, true).length > 0) {
          triggerSlipToggle();
          return;
        }
      } else {
        if (raycaster.intersectObject(standaloneBumper.hitTarget, true).length > 0) {
          triggerFlexToggle();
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
        cur.flex = tgt.flex;
      } else {
        const nextSlip = THREE.MathUtils.damp(cur.slip, tgt.slip, 6.2, dt);
        if (Math.abs(nextSlip - tgt.slip) > 0.0015) {
          cur.slip = nextSlip;
          active = true;
        } else {
          cur.slip = tgt.slip;
        }

        const nextFlex = THREE.MathUtils.damp(cur.flex, tgt.flex, 8.2, dt);
        if (Math.abs(nextFlex - tgt.flex) > 0.0015) {
          cur.flex = nextFlex;
          active = true;
        } else {
          cur.flex = tgt.flex;
        }
      }

      mountedBumper.setSlipOffFactor(cur.slip);
      standaloneBumper.setFlexFactor(cur.flex);
      // Fade contact shadow smoothly when bumper drops down below floor
      shadowMat.opacity = displayModeRef.current === 'on-flask' ? 0.72 * (1 - cur.slip * 0.8) : 0.72;

      if (camAnimActiveRef.current && camGoalPosRef.current && camGoalTargetRef.current) {
        const alpha = 1 - Math.exp(-7.5 * dt);
        camera.position.lerp(camGoalPosRef.current, alpha);
        controls.target.lerp(camGoalTargetRef.current, alpha);
        posDelta.subVectors(camera.position, camGoalPosRef.current);
        targetDelta.subVectors(controls.target, camGoalTargetRef.current);
        if (posDelta.lengthSq() < 0.0004 && targetDelta.lengthSq() < 0.0004) {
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
      flaskRig.dispose();
      mountedBumper.dispose();
      standaloneBumper.dispose();
      lizzardTextures.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      flaskRigRef.current = null;
      mountedBumperRef.current = null;
      standaloneBumperRef.current = null;
      groupsRef.current = null;
      sceneRef.current = null;
      rendererRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
      lightsRef.current = null;
    };
  }, [triggerSlipToggle, triggerFlexToggle]);

  const isLightBackdrop = activeBackdrop.isLight;
  const isSlipped = slipPct > 40;
  const isFlexed = flexPct > 40;

  return (
    <section
      aria-label="Lizzard Protective Silicone Bumper 3D Studio"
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

          {/* Clean Top-Left Title & Static Spec Metadata */}
          <div className="pointer-events-none absolute top-5 left-5 z-10">
            <div
              className={`text-xs font-mono tracking-wide ${
                isLightBackdrop ? 'text-zinc-500' : 'text-zinc-400'
              }`}
            >
              {displayMode === 'on-flask'
                ? `${activeFlaskOption.spec.label} Flask · ${activeBumperColor.label} Bumper · 46.2 mm`
                : `Lizzard Silicone Bumper · ${activeBumperColor.label} · 46.2 mm × Ø 78.5 mm`}
            </div>
            <h1
              className={`text-xl md:text-2xl font-semibold tracking-tight mt-0.5 ${
                isLightBackdrop ? 'text-zinc-950' : 'text-white'
              }`}
            >
              Protective Silicone Bumper
            </h1>
            <div
              className={`text-xs mt-1 ${
                isLightBackdrop ? 'text-zinc-500' : 'text-zinc-400'
              }`}
            >
              {displayMode === 'on-flask'
                ? 'Click bumper to slip off flask base · Debossed Lizzard shield aligned with flask logo'
                : 'Drag 360° to inspect inside cavity & air-release vent · Click bumper to test flex'}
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
              onClick={() => triggerPreset('photo-match')}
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
              {activeBumperColor.refPhoto
                ? `Official Lizzard ${activeBumperColor.label} Bumper Photo`
                : 'Official Lizzard Silicone Bumper Reference'}
            </div>
            <img
              src={activeBumperColor.refPhoto ?? BUMPER_REF_PHOTO}
              alt={`Lizzard ${activeBumperColor.label} Silicone Bumper Reference`}
              referrerPolicy="no-referrer"
              className="max-h-[78%] max-w-full object-contain select-none rounded-lg"
            />
          </div>
        )}
      </div>

      {/* Unified Collapsible Bottom Control Dock */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-32px)] max-w-[1020px]">
        <div className="bg-[#0B0C10] border border-zinc-800 rounded-xl shadow-2xl overflow-hidden">
          {/* Primary Row: Mode, Primary Slip/Flex CTA, Mix & Match, Backdrops, Spin */}
          <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div
                className="inline-flex items-center rounded-lg border border-zinc-800 bg-zinc-950 p-0.5"
                role="group"
                aria-label="Silicone bumper display mode"
              >
                <button
                  type="button"
                  onClick={() => setDisplayMode('on-flask')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    displayMode === 'on-flask'
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  On Flask
                </button>
                <button
                  type="button"
                  onClick={() => setDisplayMode('standalone')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    displayMode === 'standalone'
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Standalone Bumper
                </button>
              </div>

              {displayMode === 'on-flask' ? (
                <>
                  <button
                    type="button"
                    onClick={triggerSlipToggle}
                    title="Slip silicone bumper off flask bottom (B)"
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isSlipped
                        ? 'bg-white text-zinc-950 border-white hover:bg-zinc-200'
                        : 'bg-blue-600 text-white border-blue-500 hover:bg-blue-500'
                    }`}
                  >
                    {isSlipped ? 'Snap Bumper On' : 'Slip Bumper Off'}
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
              ) : (
                <button
                  type="button"
                  onClick={triggerFlexToggle}
                  title="Test silicone bumper flex (B)"
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isFlexed
                      ? 'bg-white text-zinc-950 border-white hover:bg-zinc-200'
                      : 'bg-blue-600 text-white border-blue-500 hover:bg-blue-500'
                  }`}
                >
                  {isFlexed ? 'Relax Bumper' : 'Flex Silicone'}
                </button>
              )}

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

          {/* Expandable Color Swatches, Camera Presets & Precision Slider */}
          {dockExpanded && (
            <div className="border-t border-zinc-800/90 px-4 py-3 space-y-3">
              {/* Row 1: Bumper Color Swatches (all 13 silicone colors) + Flask Finish Swatches */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-mono text-zinc-500 mr-1">
                    BUMPER ({SILICONE_BUMPER_COLORS.length})
                  </span>
                  {SILICONE_BUMPER_COLORS.map((c) => {
                    const active = c.id === bumperColorId;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setBumperColorId(c.id)}
                        title={`${c.label} Silicone Bumper`}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-zinc-800 text-white border-zinc-400'
                            : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-white/25 shrink-0"
                          style={{ backgroundColor: c.swatchHex }}
                        />
                        <span>{c.label}</span>
                      </button>
                    );
                  })}
                </div>

                {displayMode === 'on-flask' && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-mono text-zinc-500 mr-1">FLASK</span>
                    {BUMPER_FLASK_OPTIONS.map((f) => {
                      const active = f.key === flaskKey;
                      return (
                        <button
                          key={f.key}
                          type="button"
                          onClick={() => setFlaskKey(f.key)}
                          title={`${f.spec.label} Flask`}
                          className={`inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-zinc-800 text-white border-zinc-400'
                              : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-white/25 shrink-0"
                            style={{
                              background: f.spec.swatchCss ?? f.spec.swatchHex,
                            }}
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Row 2: Camera Presets + Precision Slip/Flex Slider */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center pt-1 border-t border-zinc-800/60">
                <div className="md:col-span-7 flex flex-wrap items-center gap-1.5">
                  {BUMPER_CAM_PRESETS.map((preset) => (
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

                {displayMode === 'on-flask' ? (
                  <div className="md:col-span-5 flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                      <span>Slip Bumper Off Flask</span>
                      <span className="tabular-nums text-zinc-200">{Math.round(slipPct)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={slipPct}
                      onChange={(e) => setSlipPct(Number(e.target.value))}
                      aria-label="Slip silicone bumper off flask base"
                      className="studio-scrubber w-full"
                    />
                  </div>
                ) : (
                  <div className="md:col-span-5 flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                      <span>Silicone Flex Test</span>
                      <span className="tabular-nums text-zinc-200">{Math.round(flexPct)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={flexPct}
                      onChange={(e) => setFlexPct(Number(e.target.value))}
                      aria-label="Test silicone bumper flex"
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
