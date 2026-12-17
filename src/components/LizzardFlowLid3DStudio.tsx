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
  Lock,
  Orbit,
  RotateCcw,
  RotateCw,
  Unlock,
} from 'lucide-react';
import { createFlowLidTextures } from '../three/lizzardBottle/flowLidTextures';
import { createFlowLid, FlowLidRig } from '../three/lizzardBottle/flowLidGeometry';
import { loadLizzardLogoImage } from '../three/lizzardBottle/lizzardLogoRelief';

type NavToolMode = 'orbit' | 'pan';
type BackdropMode = 'studio-white' | 'studio-gray' | 'obsidian-dark';

type FlowCamPresetId =
  | 'hero-34'
  | 'top-closed'
  | 'top-open'
  | 'side-profile'
  | 'front-button'
  | 'spout-macro'
  | 'underside';

interface FlowCamPreset {
  id: FlowCamPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  refPhoto: string;
  refCaption: string;
}

const FLOW_CAM_PRESETS: FlowCamPreset[] = [
  {
    id: 'hero-34',
    label: 'Hero 3/4',
    position: [11.4, 8.2, 13.8],
    target: [0, 2.35, -0.5],
    refPhoto: '/assets/aistudio/image_928d6a09.png',
    refCaption: 'Black Flow Lid Reference',
  },
  {
    id: 'top-closed',
    label: 'Top Closed',
    position: [0.02, 21.5, 0.35],
    target: [0, 2.5, -1.35],
    refPhoto: '/assets/aistudio/image_928d6a09.png',
    refCaption: 'Top Closed Reference',
  },
  {
    id: 'top-open',
    label: 'Top Open',
    position: [0.02, 23.0, 0.45],
    target: [0, 2.6, -0.6],
    refPhoto: '/assets/aistudio/image_7c4980b9.png',
    refCaption: 'Top Open Reference',
  },
  {
    id: 'side-profile',
    label: 'Side Profile',
    position: [19.2, 2.9, -0.8],
    target: [0, 2.45, -1.2],
    refPhoto: '/assets/aistudio/image_410d3747.png',
    refCaption: 'Side Profile & SS Button Reference',
  },
  {
    id: 'front-button',
    label: 'Front Button',
    position: [0.0, 3.3, 16.5],
    target: [0, 2.4, 0.4],
    refPhoto: '/assets/aistudio/image_7b8680c2.png',
    refCaption: 'Front Action Button Reference',
  },
  {
    id: 'spout-macro',
    label: 'Spout Macro',
    position: [5.4, 7.6, 8.8],
    target: [0, 3.0, 0.6],
    refPhoto: '/assets/aistudio/image_7c4980b9.png',
    refCaption: 'Internal Spout & Air Vent Reference',
  },
  {
    id: 'underside',
    label: 'Underside',
    position: [6.8, -11.5, 11.2],
    target: [0, 0.8, 0.4],
    refPhoto: '/assets/aistudio/image_23e058d5.png',
    refCaption: 'Detachable Straw & Port Schematic',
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
    fillIntensity: 0.72,
    rimIntensity: 1.15,
  },
  {
    id: 'studio-gray',
    label: 'Neutral Slate',
    bgHex: '#252830',
    isLight: false,
    envIntensity: 1.15,
    exposure: 1.18,
    keyIntensity: 2.85,
    fillIntensity: 0.78,
    rimIntensity: 1.45,
  },
  {
    id: 'obsidian-dark',
    label: 'Obsidian',
    bgHex: '#0d0f13',
    isLight: false,
    envIntensity: 1.25,
    exposure: 1.22,
    keyIntensity: 3.05,
    fillIntensity: 0.82,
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

export const LizzardFlowLid3DStudio: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [backdropMode, setBackdropMode] = useState<BackdropMode>('studio-white');
  const [toolMode, setToolMode] = useState<NavToolMode>('orbit');
  const [spacePanning, setSpacePanning] = useState(false);
  const [activePreset, setActivePreset] = useState<FlowCamPresetId>('hero-34');
  const [comparePhoto, setComparePhoto] = useState(false);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [turntable, setTurntable] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Mechanical state (drives silky spring-damped kinematics inside Three.js!)
  const [isLocked, setIsLocked] = useState(false);
  const [capOpenPct, setCapOpenPct] = useState(0);
  const [handleDeg, setHandleDeg] = useState(0);
  const [showStraw, setShowStraw] = useState(false);
  const [explodePct, setExplodePct] = useState(0);
  const [lockFeedbackMsg, setLockFeedbackMsg] = useState<string | null>(null);

  // Imperative refs for zero-reinit Three.js updates
  const rigRef = useRef<FlowLidRig | null>(null);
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

  // Smooth spring-damped target values vs current animated values (avoid React re-renders per frame!)
  const mechTargetRef = useRef({
    capOpen: 0,
    handleDeg: 0,
    buttonLock: 0,
    buttonPressPulse: 0,
    explode: 0,
  });
  const mechCurrentRef = useRef({
    capOpen: 0,
    capVel: 0,
    handleDeg: 0,
    buttonLock: 0,
    buttonPress: 0,
    explode: 0,
  });

  // Camera smooth transition targets
  const camGoalPosRef = useRef<THREE.Vector3 | null>(null);
  const camGoalTargetRef = useRef<THREE.Vector3 | null>(null);
  const camAnimActiveRef = useRef(false);

  const isLockedRef = useRef(isLocked);
  const capOpenPctRef = useRef(capOpenPct);
  const handleDegRef = useRef(handleDeg);
  isLockedRef.current = isLocked;
  capOpenPctRef.current = capOpenPct;
  handleDegRef.current = handleDeg;

  const activeBackdrop =
    BACKDROPS.find((b) => b.id === backdropMode) ?? BACKDROPS[0];
  const activePresetSpec =
    FLOW_CAM_PRESETS.find((p) => p.id === activePreset) ?? FLOW_CAM_PRESETS[0];
  const effectiveTool: NavToolMode = spacePanning ? 'pan' : toolMode;

  const flashLockMessage = useCallback((msg: string) => {
    setLockFeedbackMsg(msg);
    window.setTimeout(() => {
      setLockFeedbackMsg((cur) => (cur === msg ? null : cur));
    }, 1800);
  }, []);

  // One-touch button press to open or close the Flow Lid (respects Slide-to-Lock!)
  const triggerOpenClose = useCallback(
    (forceState?: 'open' | 'close') => {
      const currentlyOpen = capOpenPctRef.current > 30;
      const wantOpen =
        forceState === 'open' ? true : forceState === 'close' ? false : !currentlyOpen;

      if (wantOpen && isLockedRef.current) {
        // Locked! Give realistic tiny blocked button pulse + crisp hint
        mechTargetRef.current.buttonPressPulse = 0.25;
        flashLockMessage('Slide lock is engaged — unlock to open');
        requestRenderRef.current();
        return;
      }

      if (wantOpen) {
        // Press action button inward, swing handle forward out of rear hinge clearance if resting rear, pop cap open!
        mechTargetRef.current.buttonPressPulse = 1.0;
        if (handleDegRef.current < 85) {
          setHandleDeg(168);
          mechTargetRef.current.handleDeg = 168;
        }
        setCapOpenPct(100);
        mechTargetRef.current.capOpen = 1;
      } else {
        setCapOpenPct(0);
        mechTargetRef.current.capOpen = 0;
      }
      requestRenderRef.current();
    },
    [flashLockMessage]
  );

  const toggleLock = useCallback(() => {
    setIsLocked((prev) => {
      const next = !prev;
      if (next && capOpenPctRef.current > 5) {
        // Close cap cleanly first when locking
        setCapOpenPct(0);
        mechTargetRef.current.capOpen = 0;
      }
      mechTargetRef.current.buttonLock = next ? 1 : 0;
      requestRenderRef.current();
      return next;
    });
  }, []);

  // Direct 3D click / one-touch carry bail lift (lifts upright to 90° carry position or folds cleanly down)
  const triggerHandleToggle = useCallback(() => {
    const isUpright = handleDegRef.current >= 55 && handleDegRef.current <= 135;
    const nextDeg = isUpright ? (capOpenPctRef.current > 30 ? 172 : 0) : 90;
    setHandleDeg(nextDeg);
    mechTargetRef.current.handleDeg = nextDeg;
    requestRenderRef.current();
  }, []);

  const triggerPreset = useCallback((presetId: FlowCamPresetId) => {
    const preset = FLOW_CAM_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePreset(presetId);

    // Automatically pose the Flow Lid to match reference angles when switching to specific macro/open views
    if (presetId === 'top-open' || presetId === 'spout-macro') {
      setIsLocked(false);
      mechTargetRef.current.buttonLock = 0;
      setCapOpenPct(100);
      mechTargetRef.current.capOpen = 1;
      setHandleDeg(175);
      mechTargetRef.current.handleDeg = 175;
    } else if (presetId === 'top-closed' || presetId === 'side-profile') {
      setCapOpenPct(0);
      mechTargetRef.current.capOpen = 0;
      setHandleDeg(0);
      mechTargetRef.current.handleDeg = 0;
    } else if (presetId === 'front-button') {
      setCapOpenPct(0);
      mechTargetRef.current.capOpen = 0;
      setHandleDeg(0);
      mechTargetRef.current.handleDeg = 0;
    } else if (presetId === 'underside') {
      setShowStraw(true);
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
    a.download = `lizzard-flow-lid-3d-${activePreset}.png`;
    a.click();
  }, [activePreset]);

  // Sync slider inputs to mechanical targets
  useEffect(() => {
    mechTargetRef.current.capOpen = capOpenPct / 100;
    requestRenderRef.current();
  }, [capOpenPct]);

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

  // Keyboard shortcuts: V = Orbit, H = Pan, Space = Hold Pan, O = Open/Close Lid, L = Toggle Lock, R = Reset View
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
      } else if (e.key === 'l' || e.key === 'L') {
        toggleLock();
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
  }, [triggerOpenClose, triggerHandleToggle, toggleLock, triggerPreset]);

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
        err instanceof Error ? err.message : 'Unable to initialize 3D Flow Lid viewport.'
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

    // Mandatory procedural RoomEnvironment studio IBL for brushed stainless steel & matte black specular rim separation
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
    camera.position.set(11.4, 8.2, 13.8);
    cameraRef.current = camera;

    // --- Calibrated 3-Point + Underside Studio Lighting Rig (<= 3 shadow casters) ---
    const keyLight = new THREE.DirectionalLight(0xfffaf2, 2.65);
    keyLight.position.set(9.5, 13.5, 11.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 36;
      keyLight.shadow.camera.left = -9;
      keyLight.shadow.camera.right = 9;
      keyLight.shadow.camera.top = 10;
      keyLight.shadow.camera.bottom = -8;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.025;
      keyLight.shadow.radius = 3.5;
    }
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xeef3fa, 0x262932, 0.72);
    scene.add(hemiLight);

    const fillLight = new THREE.DirectionalLight(0xdce8fa, 0.72);
    fillLight.position.set(-10.5, 6.2, 8.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf2f6ff, 1.15);
    rimLight.position.set(-6.5, 9.0, -11.5);
    scene.add(rimLight);

    // Upward fill light so rotating underneath clearly illuminates the internal bottle screw threads, silicone O-ring & straw port
    const underLight = new THREE.DirectionalLight(0xe6ecf5, 0.95);
    underLight.position.set(3.5, -12.0, 5.5);
    scene.add(underLight);

    // Hardware-only overhead & side studio softbox panels for crisp elongated edge highlights on matte black PP
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const topStrip = new THREE.RectAreaLight(0xffffff, 2.4, 9.0, 4.5);
      topStrip.position.set(2.5, 12.5, 4.5);
      topStrip.lookAt(0, 2.5, 0);
      scene.add(topStrip);

      const sideStrip = new THREE.RectAreaLight(0xf4f7ff, 1.8, 3.2, 8.5);
      sideStrip.position.set(-9.5, 4.0, 5.0);
      sideStrip.lookAt(0, 2.2, 0);
      scene.add(sideStrip);
    }

    lightsRef.current = {
      key: keyLight,
      fill: fillLight,
      rim: rimLight,
    };

    // --- Construct Millimeter-Accurate Articulated 3D Flow Lid ---
    const maxAniso = isSoftwareGl ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const textures = createFlowLidTextures(maxAniso);
    const rig = createFlowLid(textures);
    rigRef.current = rig;
    scene.add(rig.root);

    // Load exact official Lizzard emblem image for crisp molded top-deck relief
    let disposed = false;
    loadLizzardLogoImage()
      .then((img) => {
        if (disposed || rigRef.current !== rig) return;
        rig.setLogoFromImage(img, maxAniso);
        requestRenderRef.current();
      })
      .catch(() => {
        // Fallback neutral grain deck remains crisp if asset unavailable
      });

    // --- Full 360° Free-Inspection OrbitControls (including full underside threads inspection!) ---
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 2.35, -0.5);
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

    // --- Direct 3D Click Raycasting (Click Action Button or Lid Cap directly to Open/Close!) ---
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      // Only treat as a direct mechanical click if user didn't drag-orbit (> 5px)
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 5) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const hitBtn = raycaster.intersectObject(rig.hitTargets.actionButton, true);
      if (hitBtn.length > 0) {
        triggerOpenClose();
        return;
      }
      const hitHandle = raycaster.intersectObject(rig.hitTargets.handle, true);
      if (hitHandle.length > 0) {
        triggerHandleToggle();
        return;
      }
      const hitCap = raycaster.intersectObject(rig.hitTargets.lidCap, true);
      if (hitCap.length > 0) {
        triggerOpenClose();
        return;
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Pre-allocated vectors (zero GC in animation loop)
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
        cur.capOpen = tgt.capOpen;
        cur.capVel = 0;
        cur.handleDeg = tgt.handleDeg;
        cur.buttonLock = tgt.buttonLock;
        cur.buttonPress = 0;
        cur.explode = tgt.explode;
        tgt.buttonPressPulse = 0;
      } else {
        // Spring-loaded torsion hinge physics for realistic crisp flip-open feel!
        const stiffness = tgt.capOpen > cur.capOpen ? 125 : 95;
        const damping = tgt.capOpen > cur.capOpen ? 16.5 : 18.0;
        const force = (tgt.capOpen - cur.capOpen) * stiffness - cur.capVel * damping;
        cur.capVel += force * dt;
        cur.capOpen += cur.capVel * dt;
        // Clamp hard against physical closed latch stop (0) and open backstop (1.03)
        if (cur.capOpen < 0) {
          cur.capOpen = 0;
          cur.capVel = 0;
        } else if (cur.capOpen > 1.02) {
          cur.capOpen = 1.02;
          cur.capVel *= -0.18;
        }
        if (Math.abs(tgt.capOpen - cur.capOpen) > 0.0008 || Math.abs(cur.capVel) > 0.002) {
          active = true;
        } else {
          cur.capOpen = tgt.capOpen;
          cur.capVel = 0;
        }

        // Smooth exponential damping for carry handle, slide lock & exploded view
        const nextHandle = THREE.MathUtils.damp(cur.handleDeg, tgt.handleDeg, 9.5, dt);
        if (Math.abs(nextHandle - tgt.handleDeg) > 0.08) {
          cur.handleDeg = nextHandle;
          active = true;
        } else {
          cur.handleDeg = tgt.handleDeg;
        }

        const nextLock = THREE.MathUtils.damp(cur.buttonLock, tgt.buttonLock, 15.0, dt);
        if (Math.abs(nextLock - tgt.buttonLock) > 0.002) {
          cur.buttonLock = nextLock;
          active = true;
        } else {
          cur.buttonLock = tgt.buttonLock;
        }

        const nextExplode = THREE.MathUtils.damp(cur.explode, tgt.explode, 8.5, dt);
        if (Math.abs(nextExplode - tgt.explode) > 0.002) {
          cur.explode = nextExplode;
          active = true;
        } else {
          cur.explode = tgt.explode;
        }

        // Tactile inward press pulse that springs immediately back out
        if (tgt.buttonPressPulse > 0.005 || cur.buttonPress > 0.005) {
          cur.buttonPress = THREE.MathUtils.damp(cur.buttonPress, tgt.buttonPressPulse, 26.0, dt);
          tgt.buttonPressPulse = THREE.MathUtils.damp(tgt.buttonPressPulse, 0, 12.0, dt);
          active = true;
        } else {
          cur.buttonPress = 0;
          tgt.buttonPressPulse = 0;
        }
      }

      rig.setCapOpenFactor(cur.capOpen);
      rig.setHandleAngleDeg(cur.handleDeg);
      rig.setButtonLockFactor(cur.buttonLock);
      rig.setButtonPressFactor(cur.buttonPress);
      rig.setExplodeFactor(cur.explode);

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
      textures.dispose();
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
  }, [triggerOpenClose, triggerHandleToggle]);

  const isLightBackdrop = activeBackdrop.isLight;
  const isOpen = capOpenPct > 30;
  const isHandleLifted = handleDeg >= 55 && handleDeg <= 135;

  return (
    <section
      aria-label="Lizzard Flow Lid 3D CAD Studio"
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

          {/* Clean Top-Left Title & Static Metadata (No Pills, No Pulsing Dots) */}
          <div className="pointer-events-none absolute top-5 left-5 z-10">
            <div
              className={`text-xs font-mono tracking-wide ${
                isLightBackdrop ? 'text-zinc-500' : 'text-zinc-400'
              }`}
            >
              Flask 2.0 · Matte Black · Ø 68 mm
            </div>
            <h1
              className={`text-xl md:text-2xl font-semibold tracking-tight mt-0.5 ${
                isLightBackdrop ? 'text-zinc-950' : 'text-white'
              }`}
            >
              The Flow Lid
            </h1>
            <div
              className={`text-xs mt-1 ${
                isLightBackdrop ? 'text-zinc-500' : 'text-zinc-400'
              }`}
            >
              Drag to orbit 360° · Click button/cap to open · Click handle to lift
            </div>
          </div>

          {/* Lock feedback toast (non-blocking, crisp solid surface) */}
          {lockFeedbackMsg && (
            <div className="pointer-events-none absolute top-5 left-1/2 -translate-x-1/2 z-20 px-3.5 py-2 rounded-lg bg-zinc-950 text-white text-xs font-medium border border-zinc-700 shadow-lg">
              {lockFeedbackMsg}
            </div>
          )}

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
              {activePresetSpec.refCaption}
            </div>
            <img
              src={activePresetSpec.refPhoto}
              alt={activePresetSpec.refCaption}
              referrerPolicy="no-referrer"
              className="max-h-[78%] max-w-full object-contain select-none rounded-lg"
            />
          </div>
        )}
      </div>

      {/* Unified Collapsible Bottom Control Dock (Zero Viewport Occlusion, Solid Backing) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-32px)] max-w-[980px]">
        <div className="bg-[#0B0C10] border border-zinc-800 rounded-xl shadow-2xl overflow-hidden">
          {/* Primary Mechanical Action Row */}
          <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {/* One-Touch Press Button (Open / Close Lid) */}
              <button
                type="button"
                onClick={() => triggerOpenClose()}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isOpen
                    ? 'bg-white text-zinc-950 border-white hover:bg-zinc-200'
                    : 'bg-blue-600 text-white border-blue-500 hover:bg-blue-500'
                }`}
              >
                {isOpen ? 'Close Lid' : 'Open Lid'}
              </button>

              {/* Carry Handle Lift / Fold Button */}
              <button
                type="button"
                onClick={triggerHandleToggle}
                title="Lift or fold carry handle (G)"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isHandleLifted
                    ? 'bg-zinc-100 text-zinc-950 border-zinc-100 hover:bg-zinc-200'
                    : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:border-zinc-500'
                }`}
              >
                {isHandleLifted ? 'Fold Handle' : 'Lift Handle'}
              </button>

              {/* Slide-to-Lock Toggle */}
              <button
                type="button"
                onClick={toggleLock}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isLocked
                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/50 hover:bg-amber-500/25'
                    : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-600'
                }`}
              >
                {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                {isLocked ? 'Slide Locked' : 'Unlocked'}
              </button>

              {/* Detachable Straw Toggle */}
              <button
                type="button"
                onClick={() => setShowStraw((s) => !s)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  showStraw
                    ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                    : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-600'
                }`}
              >
                {showStraw ? 'Straw Attached' : 'Attach Straw'}
              </button>

              {/* Backdrop Switcher */}
              <div className="hidden sm:flex items-center gap-1 pl-2 border-l border-zinc-800">
                {BACKDROPS.map((b) => {
                  const active = b.id === backdropMode;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBackdropMode(b.id)}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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

          {/* Expandable Camera Angles & Precision Sliders */}
          {dockExpanded && (
            <div className="border-t border-zinc-800/90 px-4 py-3 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              {/* Orthogonal & Macro Camera Views */}
              <div className="md:col-span-5 flex flex-wrap items-center gap-1.5">
                {FLOW_CAM_PRESETS.map((preset) => {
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

              {/* Flip-Top Cap Manual Slider */}
              <div className="md:col-span-3 flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                  <span>Flip Cap</span>
                  <span className="tabular-nums text-zinc-200">
                    {Math.round((capOpenPct / 100) * 168)}°
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={capOpenPct}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (v > 0 && isLocked) setIsLocked(false);
                    setCapOpenPct(v);
                  }}
                  aria-label="Flip lid cap opening angle"
                  className="studio-scrubber w-full"
                />
              </div>

              {/* Swinging Carry Handle Slider */}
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
                  aria-label="Explode internal gaskets and straw port"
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
