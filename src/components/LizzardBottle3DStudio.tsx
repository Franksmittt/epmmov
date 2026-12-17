import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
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
import { createLizzardTextures } from '../three/lizzardBottle/lizzardTextures';
import { loadLizzardLogoImage } from '../three/lizzardBottle/lizzardLogoRelief';
import {
  createLizzardBottle,
  LIZZARD_650_FINISHES,
  LizzardBottleRig,
  LizzardFinishId,
} from '../three/lizzardBottle/lizzardBottleGeometry';
import {
  createNaturalSceneAssets,
  NATURAL_SCENES,
  NaturalSceneAssets,
  NaturalSceneId,
} from '../three/lizzardBottle/naturalEnvironments';

type NavToolMode = 'orbit' | 'pan';

type CameraPresetId =
  | 'photo-match'
  | 'steel-neck'
  | 'lid-join'
  | 'hero-34'
  | 'cap-macro'
  | 'emblem-macro'
  | 'top-spout'
  | 'underside';

interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'photo-match',
    label: 'Full Flask',
    position: [0.22, 2.85, 10.8],
    target: [0, 2.72, 0],
  },
  {
    id: 'steel-neck',
    label: 'Steel Neck',
    position: [0.0, 5.04, 3.05],
    target: [0.0, 4.92, 0],
  },
  {
    id: 'lid-join',
    label: 'Lid Join',
    position: [0.02, 5.08, 4.05],
    target: [-0.08, 5.04, 0],
  },
  {
    id: 'hero-34',
    label: 'Hero 3/4',
    position: [-4.6, 4.1, 8.8],
    target: [-0.05, 2.95, 0],
  },
  {
    id: 'cap-macro',
    label: 'Lid 3/4',
    position: [-1.85, 6.85, 3.65],
    target: [-0.28, 5.38, 0],
  },
  {
    id: 'emblem-macro',
    label: 'Shield Crest',
    position: [0.45, 0.92, 2.85],
    target: [0.02, 0.76, 0.95],
  },
  {
    id: 'top-spout',
    label: 'Lid Top',
    position: [-0.28, 9.55, 0.35],
    target: [-0.28, 5.35, 0],
  },
  {
    id: 'underside',
    label: 'Underside',
    position: [0.35, -3.55, 2.15],
    target: [0, 0.10, 0],
  },
];

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    return /SwiftShader|llvmpipe|Software/i.test(name);
  } catch {
    return false;
  }
}

export const LizzardBottle3DStudio: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [finishId, setFinishId] = useState<LizzardFinishId>('black');
  const [sceneId, setSceneId] = useState<NaturalSceneId>('product-dark');
  const [toolMode, setToolMode] = useState<NavToolMode>('orbit');
  const [spacePanning, setSpacePanning] = useState<boolean>(false);
  const [lidVisible, setLidVisible] = useState<boolean>(false);
  const [handleDeg, setHandleDeg] = useState<number>(4);
  const [spoutOpenPct, setSpoutOpenPct] = useState<number>(0);
  const [explodePct, setExplodePct] = useState<number>(0);
  const [turntable, setTurntable] = useState<boolean>(false);
  const [activePreset, setActivePreset] = useState<CameraPresetId>('steel-neck');
  const [comparePhoto, setComparePhoto] = useState<boolean>(false);
  const [dockExpanded, setDockExpanded] = useState<boolean>(true);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Imperative refs into the Three.js scene so UI changes never re-create the WebGL context
  const rigRef = useRef<LizzardBottleRig | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const envAssetsRef = useRef<NaturalSceneAssets | null>(null);
  const lightsRef = useRef<{
    key: THREE.DirectionalLight;
    hemi: THREE.HemisphereLight;
    rim: THREE.DirectionalLight;
    fill: THREE.DirectionalLight;
    under: THREE.DirectionalLight;
    softboxes: THREE.RectAreaLight[];
  } | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const turntableRef = useRef<boolean>(false);
  const isSoftwareGlRef = useRef<boolean>(false);

  // Smooth camera transition targets (pre-allocated to avoid per-frame allocations)
  const camGoalPosRef = useRef<THREE.Vector3 | null>(null);
  const camGoalTargetRef = useRef<THREE.Vector3 | null>(null);
  const animActiveRef = useRef<boolean>(false);

  const activeFinish =
    LIZZARD_650_FINISHES.find((f) => f.id === finishId) ?? LIZZARD_650_FINISHES[0];
  const activeScene =
    NATURAL_SCENES.find((s) => s.id === sceneId) ?? NATURAL_SCENES[0];
  const effectiveTool: NavToolMode = spacePanning ? 'pan' : toolMode;

  const triggerPreset = useCallback((presetId: CameraPresetId) => {
    const preset = CAMERA_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePreset(presetId);

    if (presetId === 'steel-neck') {
      setLidVisible(false);
    } else if (presetId === 'cap-macro' || presetId === 'top-spout') {
      setLidVisible(true);
      setHandleDeg(52);
    } else if (presetId === 'lid-join') {
      setLidVisible(true);
      setHandleDeg(0);
      setSpoutOpenPct(0);
      setExplodePct(0);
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
    animActiveRef.current = true;
    requestRenderRef.current();
  }, []);

  const handleSelectFinish = useCallback((id: LizzardFinishId) => {
    const spec = LIZZARD_650_FINISHES.find((f) => f.id === id);
    if (!spec) return;
    setFinishId(id);
    setHandleDeg(spec.defaultHandleDeg);
    rigRef.current?.applyFinish(spec);
    rigRef.current?.setHandleAngleDeg(spec.defaultHandleDeg);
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
    a.download = `lizzard-bottle-3d-${finishId}-${sceneId}.png`;
    a.click();
  }, [finishId, sceneId]);

  const applyEnvironmentToScene = useCallback((id: NaturalSceneId) => {
    const spec = NATURAL_SCENES.find((s) => s.id === id) ?? NATURAL_SCENES[0];
    const scene = sceneRef.current;
    const renderer = rendererRef.current;
    const envAssets = envAssetsRef.current;
    const lights = lightsRef.current;
    if (!scene || !renderer || !envAssets || !lights) return;

    scene.background = new THREE.Color(spec.bgHex);
    scene.fog = null;
    scene.environment = envAssets.envMaps[spec.id].texture;
    scene.environmentIntensity = spec.envIntensity;
    renderer.toneMappingExposure = spec.exposure;

    lights.key.color.set(spec.keyColor);
    lights.key.intensity = spec.keyIntensity;
    lights.key.position.set(...spec.keyPos);

    lights.hemi.color.set(spec.hemiSky);
    lights.hemi.groundColor.set(spec.hemiGround);
    lights.hemi.intensity = spec.hemiIntensity;

    lights.rim.color.set(spec.rimColor);
    lights.rim.intensity = spec.rimIntensity;
    lights.rim.position.set(...spec.rimPos);

    lights.fill.color.set(spec.fillColor);
    lights.fill.intensity = spec.fillIntensity;
    lights.fill.position.set(...spec.fillPos);

    lights.under.intensity = spec.underLightIntensity;

    for (const sb of lights.softboxes) {
      sb.visible = spec.softboxEnabled;
    }

    requestRenderRef.current();
  }, []);

  // Sync Orbit vs Hand Pan tool into OrbitControls mouse & touch bindings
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

  // Keyboard shortcuts: V = Orbit, H = Hand Pan, Hold Space = Temporary Hand Pan, R = Reset View
  useEffect(() => {
    const isTypingTarget = (el: EventTarget | null) => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setSpacePanning(true);
      } else if (e.key === 'h' || e.key === 'H') {
        setToolMode('pan');
      } else if (e.key === 'v' || e.key === 'V') {
        setToolMode('orbit');
      } else if (e.key === 'r' || e.key === 'R') {
        triggerPreset('photo-match');
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setSpacePanning(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [triggerPreset]);

  // Keep reactive props synced into Three.js scene cleanly
  useEffect(() => {
    rigRef.current?.setHandleAngleDeg(handleDeg);
    requestRenderRef.current();
  }, [handleDeg]);

  useEffect(() => {
    rigRef.current?.setSpoutOpenFactor(spoutOpenPct / 100);
    requestRenderRef.current();
  }, [spoutOpenPct]);

  useEffect(() => {
    rigRef.current?.setLidUnscrewFactor(explodePct / 100);
    requestRenderRef.current();
  }, [explodePct]);

  useEffect(() => {
    rigRef.current?.setLidVisible(lidVisible);
    requestRenderRef.current();
  }, [lidVisible]);

  useEffect(() => {
    turntableRef.current = turntable;
    if (controlsRef.current && !isSoftwareGlRef.current) {
      controlsRef.current.autoRotate = turntable;
    }
    requestRenderRef.current();
  }, [turntable]);

  useEffect(() => {
    applyEnvironmentToScene(sceneId);
  }, [sceneId, applyEnvironmentToScene]);

  // Main Three.js setup & render loop (mounts once cleanly, disposes everything on unmount)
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
        err instanceof Error ? err.message : 'Unable to initialize WebGL 3D studio.'
      );
      return;
    }

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    // AgX filmic tone mapping preserves true natural highlight rolloff & organic color saturation (no CG plastic clip!)
    renderer.toneMapping = THREE.AgXToneMapping;
    renderer.toneMappingExposure = 1.04;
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
    scene.background = new THREE.Color('#ffffff');
    sceneRef.current = scene;

    // 45mm telephoto product lens feel (low distortion, matches e-commerce bottle photography)
    const camera = new THREE.PerspectiveCamera(
      34,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(0.0, 5.04, 3.05);
    cameraRef.current = camera;

    const maxAniso = isSoftwareGl ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const envAssets = createNaturalSceneAssets(renderer);
    envAssetsRef.current = envAssets;

    // --- Floor-Free Product & Natural Lighting Rig (matches image_107bd29b.png Matte Black + full underside inspection) ---
    const keyLight = new THREE.DirectionalLight(0xfffcf7, 2.35);
    keyLight.position.set(4.2, 6.2, 5.4);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 26;
      keyLight.shadow.camera.left = -4.5;
      keyLight.shadow.camera.right = 4.5;
      keyLight.shadow.camera.top = 7.5;
      keyLight.shadow.camera.bottom = -2.0;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.02;
      keyLight.shadow.radius = 4;
    }
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xdfe6f0, 0x1a1c20, 0.34);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xe4ecfa, 0.55);
    rimLight.position.set(-5.8, 5.0, -4.6);
    scene.add(rimLight);

    const detailFill = new THREE.DirectionalLight(0xffffff, 0.16);
    detailFill.position.set(-3.2, 2.2, 6.8);
    scene.add(detailFill);

    // Gentle upward light so rotating underneath reveals the recessed base ring, weld cap & laser-etched markings clearly
    const underLight = new THREE.DirectionalLight(0xeef2f8, 0.65);
    underLight.position.set(1.8, -6.2, 2.6);
    scene.add(underLight);

    // Hardware-only vertical right-of-center studio softbox (creates the exact silky vertical highlight on Matte Black!)
    const softboxes: THREE.RectAreaLight[] = [];
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();

      const heroStrip = new THREE.RectAreaLight(0xffffff, 2.8, 1.35, 7.2);
      heroStrip.position.set(2.55, 3.1, 4.4);
      heroStrip.lookAt(0, 2.95, 0);
      heroStrip.visible = true;
      scene.add(heroStrip);
      softboxes.push(heroStrip);
    }

    lightsRef.current = {
      key: keyLight,
      hemi: hemiLight,
      rim: rimLight,
      fill: detailFill,
      under: underLight,
      softboxes,
    };

    // --- Procedural Textures & Composite Lizzard Bottle (isolated, NO floor for clean video compositing!) ---
    const textures = createLizzardTextures(maxAniso);
    const initialSpec = LIZZARD_650_FINISHES.find((f) => f.id === 'black') ?? LIZZARD_650_FINISHES[0];
    const rig = createLizzardBottle(textures, initialSpec);
    rig.setLidVisible(false);
    rigRef.current = rig;
    scene.add(rig.root);

    // Load exact Lizzard logo silhouette and build true 3D curved embossed shield relief mesh
    loadLizzardLogoImage()
      .then((img) => {
        if (disposed || rigRef.current !== rig) return;
        rig.setEmbossedLogoFromImage(img, maxAniso);
        requestRenderRef.current();
      })
      .catch(() => {
        // Ignore if logo asset unavailable
      });

    // Apply initial Product Dark studio backdrop matching `bare-650-sage-steel-neck_a63df23b.jpg`
    applyEnvironmentToScene('product-dark');

    // --- Full 360° Free-Inspection OrbitControls (including underneath base + vertical screen-space panning!) ---
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0.0, 4.92, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.enablePan = true;
    controls.screenSpacePanning = true; // Lets you pan smoothly UP & DOWN along the bottle when zoomed in!
    controls.panSpeed = 1.05;
    controls.minDistance = 1.45; // Allows tight macro zoom on lid, logo, neck join, and underside base
    controls.maxDistance = 18.0;
    controls.minPolarAngle = 0; // Full top-down view
    controls.maxPolarAngle = Math.PI; // Full underside inspection (360° vertical sphere unlocked!)
    controls.autoRotate = false;
    controls.autoRotateSpeed = 1.65;
    controls.update();
    controlsRef.current = controls;

    // Cancel camera preset glide immediately when the user grabs the viewport
    const onControlStart = () => {
      camGoalPosRef.current = null;
      camGoalTargetRef.current = null;
      animActiveRef.current = false;
    };
    controls.addEventListener('start', onControlStart);

    // On-demand + smooth-damped render scheduler (zero wasted GPU cycles when idle, crisp 60fps during orbit/preset/turntable)
    let rafId = 0;
    let disposed = false;
    let lastTime = performance.now();
    const posDelta = new THREE.Vector3();
    const targetDelta = new THREE.Vector3();
    const prevCamPos = new THREE.Vector3().copy(camera.position);

    const scheduleFrame = () => {
      if (disposed || rafId !== 0) return;
      rafId = requestAnimationFrame(tick);
    };

    const tick = (now: number) => {
      rafId = 0;
      if (disposed) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      let needsMore = false;

      if (animActiveRef.current && camGoalPosRef.current && camGoalTargetRef.current) {
        const lerpAlpha = 1 - Math.exp(-7.5 * dt);
        camera.position.lerp(camGoalPosRef.current, lerpAlpha);
        controls.target.lerp(camGoalTargetRef.current, lerpAlpha);

        posDelta.subVectors(camera.position, camGoalPosRef.current);
        targetDelta.subVectors(controls.target, camGoalTargetRef.current);
        if (posDelta.lengthSq() < 0.0004 && targetDelta.lengthSq() < 0.0004) {
          camera.position.copy(camGoalPosRef.current);
          controls.target.copy(camGoalTargetRef.current);
          animActiveRef.current = false;
          camGoalPosRef.current = null;
          camGoalTargetRef.current = null;
        } else {
          needsMore = true;
        }
      }

      prevCamPos.copy(camera.position);
      controls.update();
      const dampingMoved = prevCamPos.distanceToSquared(camera.position) > 1e-7;

      if (dampingMoved || turntableRef.current) {
        needsMore = true;
      }

      renderer.render(scene, camera);

      if (needsMore && !isSoftwareGl) {
        scheduleFrame();
      }
    };

    const requestRender = () => {
      if (disposed) return;
      if (isSoftwareGl) {
        if (rafId !== 0) return;
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          if (disposed) return;
          controls.update();
          renderer.render(scene, camera);
        });
      } else {
        scheduleFrame();
      }
    };

    requestRenderRef.current = requestRender;
    controls.addEventListener('change', requestRender);

    // ResizeObserver handles both window resizes AND Split Compare toggle cleanly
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

    // Initial hero render
    renderer.render(scene, camera);

    return () => {
      disposed = true;
      if (rafId !== 0) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      rig.dispose();
      textures.dispose();
      envAssets.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      rigRef.current = null;
      sceneRef.current = null;
      rendererRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
      envAssetsRef.current = null;
      lightsRef.current = null;
    };
  }, [applyEnvironmentToScene]);

  const isLightBackdrop = activeScene.isLightUi;

  return (
    <section
      aria-label="Lizzard 3D Product Studio"
      className="relative w-full rounded-2xl overflow-hidden border border-zinc-800/90 bg-[#08080B]"
      style={{ height: 'calc(100vh - 108px)', minHeight: '640px' }}
    >
      {/* Split Container: Full-Bleed 3D Viewport + Optional Side-by-Side Reference Photo */}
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

          {/* Minimal Top-Left Scene Title (No backdrop-filter over WebGL!) */}
          <div className="pointer-events-none absolute top-5 left-5 z-10">
            <div
              className={`text-[11px] font-mono uppercase tracking-[0.16em] ${
                isLightBackdrop ? 'text-zinc-500' : 'text-zinc-400'
              }`}
            >
              Lizzard Insulated Bottle · {activeScene.label}
            </div>
            <h1
              className={`text-xl md:text-2xl font-semibold tracking-tight mt-0.5 ${
                isLightBackdrop ? 'text-zinc-950' : 'text-white'
              }`}
            >
              {activeFinish.label}
            </h1>
          </div>

          {/* Compact Top-Right Navigation & Utility Bar (Orbit / Hand Pan / Reset / Compare / Export) */}
          <div className="absolute top-5 right-5 z-10 flex flex-wrap items-center justify-end gap-2">
            {/* Orbit vs Hand Pan Tool Toggle (Shortcuts: V = Orbit, H = Hand, Hold Space = Pan) */}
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
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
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
                title="Hand tool — pan up, down, left, right (H or hold Space)"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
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
              title="Reset camera view (R)"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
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
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                comparePhoto
                  ? 'bg-zinc-950 text-white border-zinc-950'
                  : isLightBackdrop
                  ? 'bg-white text-zinc-800 border-zinc-300 hover:border-zinc-500'
                  : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:border-zinc-500'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              {comparePhoto ? 'Hide Reference' : 'Compare Photo'}
            </button>

            <button
              type="button"
              onClick={handleExportPng}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-zinc-950 text-white border border-zinc-800 hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              Save PNG
            </button>
          </div>
        </div>

        {/* Optional Side-by-Side Reference Photo Panel */}
        {comparePhoto && (
          <div className="w-[38%] max-w-[460px] h-full border-l border-zinc-200 bg-white flex flex-col items-center justify-center relative shrink-0 p-6">
            <div className="absolute top-5 left-5 text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-500">
              {!lidVisible || activePreset === 'steel-neck'
                ? 'Bare Flask Steel Neck Reference'
                : spoutOpenPct > 35
                ? 'Open Spout Reference'
                : activePreset === 'lid-join'
                ? 'Lid & Neck Join Reference'
                : activePreset === 'top-spout'
                ? 'Lid Top View Reference'
                : activePreset === 'cap-macro'
                ? 'Lid 3/4 Reference'
                : activePreset === 'emblem-macro' && finishId === 'matte-black'
                ? 'Logo Macro Reference'
                : 'Source Reference Photo'}
            </div>
            <img
              src={
                !lidVisible || activePreset === 'steel-neck'
                  ? '/assets/aistudio/bare-650-sage-steel-neck_a63df23b.jpg'
                  : spoutOpenPct > 35
                  ? '/assets/aistudio/image_094c46ac.png'
                  : activePreset === 'lid-join'
                  ? '/assets/aistudio/image_75069e35.png'
                  : activePreset === 'top-spout'
                  ? '/assets/aistudio/image_b4e4a5ad.png'
                  : activePreset === 'cap-macro'
                  ? '/assets/aistudio/image_ac6c4314.png'
                  : activePreset === 'emblem-macro' && finishId === 'matte-black'
                  ? '/assets/aistudio/image_6290ad05.png'
                  : activeFinish.referencePhoto ?? '/assets/aistudio/image_107bd29b.png'
              }
              alt={`${activeFinish.label} reference photograph`}
              className="max-h-[78%] max-w-full object-contain select-none rounded-lg"
            />
          </div>
        )}
      </div>

      {/* Collapsible Bottom Control Dock (Never covers mid-left/right of 3D bottle, solid surface) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-32px)] max-w-[980px]">
        <div className="bg-[#0B0B0F] border border-zinc-800 rounded-xl shadow-2xl overflow-hidden">
          {/* Compact Dock Header Bar */}
          <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            {/* Finish Swatches */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 mr-1">
                Finish
              </span>
              {LIZZARD_650_FINISHES.map((item) => {
                const selected = item.id === finishId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectFinish(item.id)}
                    title={item.label}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                        : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-600'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-white/25 shrink-0"
                      style={{ background: item.swatchCss ?? item.swatchHex }}
                    />
                    <span className="hidden sm:inline">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Right Controls: Bare Flask / Lid Toggle + Turntable + Collapse Toggle */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLidVisible((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                  !lidVisible
                    ? 'bg-emerald-600 text-white border-emerald-500'
                    : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-600'
                }`}
              >
                {lidVisible ? 'Remove Lid' : 'Bare Flask (No Lid)'}
              </button>

              <button
                type="button"
                onClick={() => setTurntable((t) => !t)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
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
                aria-label={dockExpanded ? 'Collapse studio controls' : 'Expand studio controls'}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 cursor-pointer"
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

          {/* Expandable Environment, Camera & Mechanical Row */}
          {dockExpanded && (
            <div className="border-t border-zinc-800/90">
              {/* Natural Environment & Lighting Selector */}
              <div className="px-4 py-2 border-b border-zinc-800/70 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 mr-1.5">
                  Scene
                </span>
                {NATURAL_SCENES.map((sc) => {
                  const active = sceneId === sc.id;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setSceneId(sc.id)}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                        active
                          ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                          : 'bg-zinc-950 text-zinc-400 border-zinc-800/80 hover:text-zinc-200 hover:border-zinc-700'
                      }`}
                    >
                      {sc.label}
                    </button>
                  );
                })}
              </div>

              <div className="px-4 py-3 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                {/* Camera Angles */}
                <div className="md:col-span-4 flex flex-wrap items-center gap-1.5">
                  {CAMERA_PRESETS.map((preset) => {
                    const active = activePreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => triggerPreset(preset.id)}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                          active
                            ? 'bg-zinc-800 text-white border-zinc-600'
                            : 'bg-zinc-950 text-zinc-400 border-zinc-800/80 hover:text-zinc-200 hover:border-zinc-700'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

              {/* Hinged Carry Handle Slider */}
              <div className="md:col-span-3 flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                  <span>Hinge Handle</span>
                  <span className="tabular-nums text-zinc-200">{Math.round(handleDeg)}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={145}
                  step={1}
                  value={handleDeg}
                  onChange={(e) => setHandleDeg(Number(e.target.value))}
                  aria-label="Hinge handle rotation"
                  className="studio-scrubber w-full"
                />
              </div>

              {/* Hinged Flip-Open Spout Cap Slider */}
              <div className="md:col-span-3 flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                  <span>Flip Spout Cap</span>
                  <span className="tabular-nums text-zinc-200">{Math.round(spoutOpenPct)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={spoutOpenPct}
                  onChange={(e) => setSpoutOpenPct(Number(e.target.value))}
                  aria-label="Flip open hinged spout cap"
                  className="studio-scrubber w-full"
                />
              </div>

                {/* Unscrew Wide Lid Slider */}
                <div className="md:col-span-2 flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                    <span>Screw Lid</span>
                    <span className="tabular-nums text-zinc-200">{Math.round(explodePct)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={explodePct}
                    onChange={(e) => {
                      if (!lidVisible) setLidVisible(true);
                      setExplodePct(Number(e.target.value));
                    }}
                    aria-label="Screw or unscrew wide mouth lid"
                    className="studio-scrubber w-full"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
