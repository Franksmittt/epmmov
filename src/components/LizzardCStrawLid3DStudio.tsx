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
import {
  createStandaloneCStrawLid,
  CSTRAW_LID_COLORS,
  CStrawLidColorId,
  CStrawLidRig,
} from '../three/lizzardBottle/cStrawLidGeometry';

type NavToolMode = 'orbit' | 'pan';
type BackdropMode = 'studio-white' | 'studio-gray' | 'obsidian-dark';

type CStrawCamPresetId =
  | 'hero-34'
  | 'top-closed'
  | 'side-open'
  | 'keyhole-macro'
  | 'straw-kit'
  | 'underside';

interface CStrawCamPreset {
  id: CStrawCamPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  refPhoto: string;
  refCaption: string;
}

const CSTRAW_CAM_PRESETS: CStrawCamPreset[] = [
  {
    id: 'hero-34',
    label: 'Hero 3/4',
    position: [-11.4, 8.8, 9.6],
    target: [0, 2.3, 0.4],
    refPhoto: '/assets/aistudio/image_36780d0a.png',
    refCaption: 'Matte Black C-Straw Lid Reference',
  },
  {
    id: 'top-closed',
    label: 'Top Closed',
    position: [0.02, 20.5, 0.45],
    target: [0, 2.2, -0.8],
    refPhoto: '/assets/aistudio/image_36780d0a.png',
    refCaption: 'Top-Down Deck, Trough & C-Bail Reference',
  },
  {
    id: 'side-open',
    label: 'Side Open',
    position: [-16.8, 3.6, 0.8],
    target: [0, 2.6, 0.6],
    refPhoto: '/assets/aistudio/image_246ccbdd.png',
    refCaption: 'Side Elevation Open Straw & Keyhole Reference',
  },
  {
    id: 'keyhole-macro',
    label: 'Keyhole Macro',
    position: [-9.2, 2.2, 4.4],
    target: [-3.2, 1.5, 0.8],
    refPhoto: '/assets/aistudio/image_eb854c1d.png',
    refCaption: 'Olive Keyhole Slide-Detent & Pivot Boss Reference',
  },
  {
    id: 'straw-kit',
    label: 'Straw & Kit',
    position: [-14.5, 2.6, 12.5],
    target: [0, -3.4, 0.8],
    refPhoto: '/assets/aistudio/image_3c464fb3.png',
    refCaption: 'Soft Lilac Lid & Detachable Straw Kit Reference',
  },
  {
    id: 'underside',
    label: 'Underside',
    position: [-6.4, -10.8, 10.2],
    target: [0, 1.0, 0.3],
    refPhoto: '/assets/aistudio/image_3c464fb3.png',
    refCaption: 'Internal Wide-Mouth Threads, O-Ring & Straw Port',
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

export const LizzardCStrawLid3DStudio: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [colorId, setColorId] = useState<CStrawLidColorId>('matte-black');
  const [backdropMode, setBackdropMode] = useState<BackdropMode>('studio-white');
  const [toolMode, setToolMode] = useState<NavToolMode>('orbit');
  const [spacePanning, setSpacePanning] = useState(false);
  const [activePreset, setActivePreset] = useState<CStrawCamPresetId>('hero-34');
  const [comparePhoto, setComparePhoto] = useState(false);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [turntable, setTurntable] = useState(false);
  const [showStraw, setShowStraw] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Mechanical articulation state
  const [strawPct, setStrawPct] = useState(0);
  const [handleDeg, setHandleDeg] = useState(155);
  const [explodePct, setExplodePct] = useState(0);

  // Imperative Three.js refs
  const rigRef = useRef<CStrawLidRig | null>(null);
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
    strawOpen: 0,
    handleDeg: 155,
    explode: 0,
  });
  const mechCurrentRef = useRef({
    strawOpen: 0,
    handleDeg: 155,
    explode: 0,
  });

  const camGoalPosRef = useRef<THREE.Vector3 | null>(null);
  const camGoalTargetRef = useRef<THREE.Vector3 | null>(null);
  const camAnimActiveRef = useRef(false);

  const strawPctRef = useRef(strawPct);
  const handleDegRef = useRef(handleDeg);
  strawPctRef.current = strawPct;
  handleDegRef.current = handleDeg;

  const activeColor =
    CSTRAW_LID_COLORS.find((c) => c.id === colorId) ?? CSTRAW_LID_COLORS[0];
  const activeBackdrop =
    BACKDROPS.find((b) => b.id === backdropMode) ?? BACKDROPS[0];
  const activePresetSpec =
    CSTRAW_CAM_PRESETS.find((p) => p.id === activePreset) ?? CSTRAW_CAM_PRESETS[0];
  const effectiveTool: NavToolMode = spacePanning ? 'pan' : toolMode;

  // Auto-match all 4 uploaded reference photos to the active color & camera view
  let comparePhotoUrl = activePresetSpec.refPhoto;
  let comparePhotoCaption = activePresetSpec.refCaption;
  if (activePreset === 'top-closed' || activePreset === 'hero-34') {
    if (colorId === 'soft-lilac') {
      comparePhotoUrl = '/assets/aistudio/image_3c464fb3.png';
      comparePhotoCaption = 'Soft Lilac C-Straw Top & Straw Reference';
    } else if (colorId === 'olive-green' && activePreset === 'hero-34') {
      comparePhotoUrl = '/assets/aistudio/image_eb854c1d.png';
      comparePhotoCaption = 'Olive Green C-Straw Side Reference';
    } else if (colorId === 'desert-sand' && activePreset === 'hero-34') {
      comparePhotoUrl = '/assets/aistudio/image_246ccbdd.png';
      comparePhotoCaption = 'Desert Sand C-Straw Side Reference';
    } else {
      comparePhotoUrl = '/assets/aistudio/image_36780d0a.png';
      comparePhotoCaption = 'Matte Black C-Straw Top-Down Reference';
    }
  } else if (activePreset === 'side-open' || activePreset === 'keyhole-macro') {
    if (colorId === 'olive-green') {
      comparePhotoUrl = '/assets/aistudio/image_eb854c1d.png';
      comparePhotoCaption = 'Olive Green Open Straw & Tilted Handle Reference';
    } else {
      comparePhotoUrl = '/assets/aistudio/image_246ccbdd.png';
      comparePhotoCaption = 'Desert Sand Open Straw & Keyhole Reference';
    }
  }

  // One-click / direct-3D-click Flip Straw Open (98°) / Close (0°)
  const triggerStrawToggle = useCallback((forceState?: 'open' | 'close') => {
    const currentlyOpen = strawPctRef.current > 30;
    const wantOpen =
      forceState === 'open' ? true : forceState === 'close' ? false : !currentlyOpen;

    if (wantOpen) {
      // Swing handle cleanly out of the sipping zone if it was arched upright over the straw
      if (handleDegRef.current > 55 && handleDegRef.current < 135) {
        setHandleDeg(12);
        mechTargetRef.current.handleDeg = 12;
      }
      setStrawPct(100);
      mechTargetRef.current.strawOpen = 1;
    } else {
      setStrawPct(0);
      mechTargetRef.current.strawOpen = 0;
    }
    requestRenderRef.current();
  }, []);

  // One-click / direct-3D-click Wide C-Bail Carry Handle articulation (90° upright carry vs folded rest)
  const triggerHandleToggle = useCallback(() => {
    const isCarryUp = handleDegRef.current >= 65 && handleDegRef.current <= 118;
    if (isCarryUp) {
      // Fold cleanly down: 0° horizontal when straw is open, 155° arched over sipping tip when closed
      const restDeg = strawPctRef.current > 30 ? 0 : 155;
      setHandleDeg(restDeg);
      mechTargetRef.current.handleDeg = restDeg;
    } else {
      // Close straw smoothly if open so carrying upright by the bail never interferes with the drinking mouthpiece
      if (strawPctRef.current > 10) {
        setStrawPct(0);
        mechTargetRef.current.strawOpen = 0;
      }
      setHandleDeg(90);
      mechTargetRef.current.handleDeg = 90;
    }
    requestRenderRef.current();
  }, []);

  const triggerPreset = useCallback(
    (presetId: CStrawCamPresetId) => {
      const preset = CSTRAW_CAM_PRESETS.find((p) => p.id === presetId);
      if (!preset) return;
      setActivePreset(presetId);

      // Pose lid to match each studio photograph accurately
      if (presetId === 'side-open' || presetId === 'keyhole-macro') {
        setStrawPct(100);
        mechTargetRef.current.strawOpen = 1;
        const targetHandle = colorId === 'olive-green' ? 15 : 0;
        setHandleDeg(targetHandle);
        mechTargetRef.current.handleDeg = targetHandle;
        setShowStraw(false);
      } else if (presetId === 'top-closed') {
        setStrawPct(0);
        mechTargetRef.current.strawOpen = 0;
        setHandleDeg(155);
        mechTargetRef.current.handleDeg = 155;
        setShowStraw(false);
      } else if (presetId === 'straw-kit') {
        setStrawPct(100);
        mechTargetRef.current.strawOpen = 1;
        setHandleDeg(12);
        mechTargetRef.current.handleDeg = 12;
        setShowStraw(true);
      } else if (presetId === 'hero-34') {
        setShowStraw(false);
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
    },
    [colorId]
  );

  const handleExportPng = useCallback(() => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    if (!renderer || !scene || !camera) return;
    renderer.render(scene, camera);
    const dataUrl = renderer.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `lizzard-c-straw-lid-${colorId}-${activePreset}.png`;
    a.click();
  }, [activePreset, colorId]);

  // Sync sliders & toggles to imperative Three.js targets
  useEffect(() => {
    mechTargetRef.current.strawOpen = strawPct / 100;
    requestRenderRef.current();
  }, [strawPct]);

  useEffect(() => {
    mechTargetRef.current.handleDeg = handleDeg;
    requestRenderRef.current();
  }, [handleDeg]);

  useEffect(() => {
    mechTargetRef.current.explode = explodePct / 100;
    requestRenderRef.current();
  }, [explodePct]);

  useEffect(() => {
    rigRef.current?.setShowStraw(showStraw);
    requestRenderRef.current();
  }, [showStraw]);

  useEffect(() => {
    rigRef.current?.applyColor(activeColor);
    requestRenderRef.current();
  }, [activeColor]);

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

  // Sync Orbit vs Hand Pan tool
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

  // Keyboard shortcuts: V = Orbit, H = Pan, Space = Hold Pan, O = Flip Straw, G = Lift/Fold Handle, R = Reset View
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
        triggerStrawToggle();
      } else if (e.key === 'g' || e.key === 'G') {
        triggerHandleToggle();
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
  }, [triggerStrawToggle, triggerHandleToggle, triggerPreset]);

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
        err instanceof Error ? err.message : 'Unable to initialize 3D C-Straw Lid viewport.'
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

    // Procedural RoomEnvironment studio IBL for crisp matte molded polypropylene highlights
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 1.05;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      34,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      140
    );
    camera.position.set(-11.4, 8.8, 9.6);
    cameraRef.current = camera;

    // --- Calibrated 3-Point + Underside Studio Lighting Rig ---
    const keyLight = new THREE.DirectionalLight(0xfffaf2, 2.65);
    keyLight.position.set(-9.5, 13.8, 10.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 42;
      keyLight.shadow.camera.left = -10;
      keyLight.shadow.camera.right = 10;
      keyLight.shadow.camera.top = 12;
      keyLight.shadow.camera.bottom = -16;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.025;
      keyLight.shadow.radius = 3.5;
    }
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xeef3fa, 0x262932, 0.72);
    scene.add(hemiLight);

    const fillLight = new THREE.DirectionalLight(0xdce8fa, 0.78);
    fillLight.position.set(10.5, 6.4, 8.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf2f6ff, 1.18);
    rimLight.position.set(6.5, 9.2, -11.5);
    scene.add(rimLight);

    const underLight = new THREE.DirectionalLight(0xe6ecf5, 0.96);
    underLight.position.set(-3.5, -12.0, 5.5);
    scene.add(underLight);

    // Hardware-only overhead & side studio softboxes for crisp sculpted bevel highlights
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const topStrip = new THREE.RectAreaLight(0xffffff, 2.35, 9.5, 4.5);
      topStrip.position.set(-2.0, 12.5, 4.2);
      topStrip.lookAt(0, 2.4, 0);
      scene.add(topStrip);

      const sideStrip = new THREE.RectAreaLight(0xf4f7ff, 1.85, 3.2, 8.5);
      sideStrip.position.set(-10.0, 4.2, -4.5);
      sideStrip.lookAt(0, 2.2, 0);
      scene.add(sideStrip);
    }

    lightsRef.current = {
      key: keyLight,
      fill: fillLight,
      rim: rimLight,
    };

    // --- Construct Millimeter-Accurate Articulated 3D C-Straw Lid ---
    const maxAniso = isSoftwareGl ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const flowTextures = createFlowLidTextures(maxAniso);
    const rig = createStandaloneCStrawLid(flowTextures, CSTRAW_LID_COLORS[0]);
    rigRef.current = rig;
    scene.add(rig.root);

    // --- Full 360° Free-Inspection OrbitControls ---
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 2.3, 0.4);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.068;
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.panSpeed = 1.0;
    controls.minDistance = 4.2;
    controls.maxDistance = 44.0;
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

    // --- Direct 3D Click Raycasting (Click flip straw to open/close; click C-bail handle to lift/fold!) ---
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
      const hitStraw = raycaster.intersectObject(rig.hitTargets.strawSpout, true);
      if (hitStraw.length > 0) {
        triggerStrawToggle();
        return;
      }
      const hitHandle = raycaster.intersectObject(rig.hitTargets.handle, true);
      if (hitHandle.length > 0) {
        triggerHandleToggle();
        return;
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Pre-allocated vectors (zero per-frame GC)
    const posDelta = new THREE.Vector3();
    const targetDelta = new THREE.Vector3();
    const prevCamPos = new THREE.Vector3().copy(camera.position);

    let disposed = false;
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
        cur.strawOpen = tgt.strawOpen;
        cur.handleDeg = tgt.handleDeg;
        cur.explode = tgt.explode;
      } else {
        const nextStraw = THREE.MathUtils.damp(cur.strawOpen, tgt.strawOpen, 10.5, dt);
        if (Math.abs(nextStraw - tgt.strawOpen) > 0.0015) {
          cur.strawOpen = nextStraw;
          active = true;
        } else {
          cur.strawOpen = tgt.strawOpen;
        }

        const nextHandle = THREE.MathUtils.damp(cur.handleDeg, tgt.handleDeg, 9.0, dt);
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
      }

      rig.setStrawOpenFactor(cur.strawOpen);
      rig.setHandleAngleDeg(cur.handleDeg);
      rig.setExplodeFactor(cur.explode);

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
  }, [triggerStrawToggle, triggerHandleToggle]);

  const isLightBackdrop = activeBackdrop.isLight;
  const isStrawOpen = strawPct > 30;
  const isHandleLifted = handleDeg >= 65 && handleDeg <= 118;

  return (
    <section
      aria-label="Lizzard C-Straw Lid 3D CAD Studio"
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
              Lizzard Flask · {activeColor.label} · Ø 68 mm
            </div>
            <h1
              className={`text-xl md:text-2xl font-semibold tracking-tight mt-0.5 ${
                isLightBackdrop ? 'text-zinc-950' : 'text-white'
              }`}
            >
              The C-Straw Lid
            </h1>
            <div
              className={`text-xs mt-1 ${
                isLightBackdrop ? 'text-zinc-500' : 'text-zinc-400'
              }`}
            >
              Drag to orbit 360° · Click straw to flip open · Click handle to swing · Scroll to zoom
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
              {/* Flip Straw Open / Close Button */}
              <button
                type="button"
                onClick={() => triggerStrawToggle()}
                title="Flip drinking straw open or closed (O)"
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isStrawOpen
                    ? 'bg-white text-zinc-950 border-white hover:bg-zinc-200'
                    : 'bg-blue-600 text-white border-blue-500 hover:bg-blue-500'
                }`}
              >
                {isStrawOpen ? 'Close Straw' : 'Open Straw'}
              </button>

              {/* Wide C-Bail Handle Lift / Fold Button */}
              <button
                type="button"
                onClick={triggerHandleToggle}
                title="Lift or fold C-bail carry handle (G)"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isHandleLifted
                    ? 'bg-zinc-100 text-zinc-950 border-zinc-100 hover:bg-zinc-200'
                    : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:border-zinc-500'
                }`}
              >
                {isHandleLifted ? 'Fold Handle' : 'Lift Handle'}
              </button>

              {/* Detachable Long Dipping Straw Toggle */}
              <button
                type="button"
                onClick={() => setShowStraw((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  showStraw
                    ? 'bg-zinc-100 text-zinc-950 border-zinc-100 hover:bg-zinc-200'
                    : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:border-zinc-500'
                }`}
              >
                {showStraw ? 'Hide Straw' : 'Attach Straw'}
              </button>

              {/* Color Finish Swatches (All 4 Photo-Matched Polypropylene Colorways) */}
              <div
                className="flex flex-wrap items-center gap-1 pl-2 border-l border-zinc-800"
                role="group"
                aria-label="C-Straw lid color finish"
              >
                {CSTRAW_LID_COLORS.map((c) => {
                  const active = c.id === colorId;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setColorId(c.id);
                        if (activePreset === 'side-open') {
                          const targetDeg = c.id === 'olive-green' ? 15 : 0;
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
                        className="w-3 h-3 rounded-full border border-white/25 shrink-0"
                        style={{ backgroundColor: c.swatchHex }}
                      />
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
                {CSTRAW_CAM_PRESETS.map((preset) => {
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

              {/* Flip Straw Slider (0° .. 98°) */}
              <div className="md:col-span-3 flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                  <span>Flip Straw</span>
                  <span className="tabular-nums text-zinc-200">
                    {Math.round((strawPct / 100) * 98)}°
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={strawPct}
                  onChange={(e) => setStrawPct(Number(e.target.value))}
                  aria-label="Flip drinking straw open or closed"
                  className="studio-scrubber w-full"
                />
              </div>

              {/* Wide C-Bail Handle Swing Slider (0° .. 180°) */}
              <div className="md:col-span-2 flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                  <span>Handle</span>
                  <span className="tabular-nums text-zinc-200">{Math.round(handleDeg)}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={180}
                  step={1}
                  value={handleDeg}
                  onChange={(e) => setHandleDeg(Number(e.target.value))}
                  aria-label="C-bail carry handle angle"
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
                  aria-label="Explode internal sealing O-ring and straw assembly"
                  className="studio-scrubber w-full"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
