import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { Hand, Orbit, RotateCcw, RotateCw } from 'lucide-react';
import { createLizzardTextures } from '../three/lizzardBottle/lizzardTextures';
import { createFlowLidTextures } from '../three/lizzardBottle/flowLidTextures';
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
import {
  createStandaloneSpoutLid,
  SPOUT_LID_COLORS,
  SpoutHandleVariant,
  SpoutLidColorId,
  SpoutLidRig,
} from '../three/lizzardBottle/spoutLidGeometry';
import {
  createFlowLid,
  FlowLidRig,
} from '../three/lizzardBottle/flowLidGeometry';
import {
  createStandaloneCStrawLid,
  CSTRAW_LID_COLORS,
  CStrawLidColorId,
  CStrawLidRig,
} from '../three/lizzardBottle/cStrawLidGeometry';
import {
  SILICONE_BAND_COLORS,
  SiliconeBandColorId,
} from '../three/lizzardBottle/siliconeBandGeometry';
import {
  createLizzardSiliconeBumperRig,
  DEFAULT_SILICONE_BUMPER_DIMS,
  LizzardSiliconeBumperRig,
  SILICONE_BUMPER_COLORS,
  SiliconeBumperColorId,
} from '../three/lizzardBottle/siliconeBumperGeometry';

/**
 * Chug skirt radius in flask units (the LIZZARD band). That width sits right on the shoulder.
 * Spout, flow and C-straw are built at Ø 68 mm, radius 3.4 in their own units (1 = 10 mm).
 * One uniform scale matches that skirt. Height follows, so the lid stays in proportion.
 */
const CHUG_SKIRT_R = 0.772;
const REPLACEMENT_LID_R = 3.4;
const LID_ON_FLASK = CHUG_SKIRT_R / REPLACEMENT_LID_R;
/** Painted shoulder. Lid bottom lip sits here so the steel neck goes up inside the lid. */
const LID_SEAT_Y = 4.82;

type LidKind = 'chug' | 'spout' | 'flow' | 'cstraw' | 'none';
type LookId = 'flask' | 'lid' | 'foot';

const LOOKS: Record<LookId, { position: [number, number, number]; target: [number, number, number] }> = {
  flask: { position: [0.22, 2.85, 10.8], target: [0, 2.72, 0] },
  lid: { position: [-1.15, 6.55, 4.35], target: [0, 5.2, 0] },
  foot: { position: [1.35, 1.05, 3.6], target: [0, 0.45, 0] },
};

const LID_LABEL: Record<LidKind, string> = {
  chug: 'Chug lid',
  spout: 'Spout lid',
  flow: 'Flow lid',
  cstraw: 'C-Straw lid',
  none: 'Bare neck',
};

function seatLid(root: THREE.Object3D) {
  root.scale.setScalar(LID_ON_FLASK);
  root.position.set(0, LID_SEAT_Y, 0);
  root.visible = false;
}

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

export const LizzardFitStudio: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const flaskRef = useRef<LizzardBottleRig | null>(null);
  const spoutRef = useRef<SpoutLidRig | null>(null);
  const flowRef = useRef<FlowLidRig | null>(null);
  const cstrawRef = useRef<CStrawLidRig | null>(null);
  const bumperRef = useRef<LizzardSiliconeBumperRig | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const envRef = useRef<NaturalSceneAssets | null>(null);
  const lightsRef = useRef<{
    key: THREE.DirectionalLight;
    hemi: THREE.HemisphereLight;
    rim: THREE.DirectionalLight;
    fill: THREE.DirectionalLight;
    under: THREE.DirectionalLight;
    softboxes: THREE.RectAreaLight[];
  } | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const camGoalPos = useRef<THREE.Vector3 | null>(null);
  const camGoalTarget = useRef<THREE.Vector3 | null>(null);
  const animating = useRef(false);

  const [finishId, setFinishId] = useState<LizzardFinishId>('black');
  const [sceneId, setSceneId] = useState<NaturalSceneId>('product-white');
  const [lid, setLid] = useState<LidKind>('chug');
  const [spoutColor, setSpoutColor] = useState<SpoutLidColorId>('matte-black');
  const [spoutHandle, setSpoutHandle] = useState<SpoutHandleVariant>('easy-grip');
  const [bandColor, setBandColor] = useState<SiliconeBandColorId>('obsidian-black');
  const [bandOn, setBandOn] = useState(true);
  const [cstrawColor, setCstrawColor] = useState<CStrawLidColorId>('matte-black');
  const [bumperId, setBumperId] = useState<SiliconeBumperColorId | null>(null);
  const [openPct, setOpenPct] = useState(0);
  const [handleDeg, setHandleDeg] = useState(8);
  const [turntable, setTurntable] = useState(false);
  const [tool, setTool] = useState<'orbit' | 'pan'>('orbit');
  const [webglError, setWebglError] = useState<string | null>(null);

  const sceneIdRef = useRef(sceneId);
  sceneIdRef.current = sceneId;
  const turntableRef = useRef(turntable);
  turntableRef.current = turntable;

  const lookAt = useCallback((id: LookId) => {
    const look = LOOKS[id];
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;
    camGoalPos.current = new THREE.Vector3(...look.position);
    camGoalTarget.current = new THREE.Vector3(...look.target);
    animating.current = true;
    requestRenderRef.current();
  }, []);

  const applyScene = useCallback((id: NaturalSceneId) => {
    const spec = NATURAL_SCENES.find((s) => s.id === id) ?? NATURAL_SCENES[0];
    const scene = sceneRef.current;
    const renderer = rendererRef.current;
    const env = envRef.current;
    const lights = lightsRef.current;
    if (!scene || !renderer || !env || !lights) return;
    scene.background = new THREE.Color(spec.bgHex);
    scene.environment = env.envMaps[spec.id].texture;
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
    for (const box of lights.softboxes) box.visible = spec.softboxEnabled;
    requestRenderRef.current();
  }, []);

  useEffect(() => {
    applyScene(sceneId);
  }, [sceneId, applyScene]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.mouseButtons =
      tool === 'pan'
        ? { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE }
        : { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
    controls.touches =
      tool === 'pan'
        ? { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE }
        : { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
  }, [tool]);

  useEffect(() => {
    const flask = flaskRef.current;
    if (!flask) return;
    flask.setLidVisible(lid === 'chug');
    if (spoutRef.current) spoutRef.current.root.visible = lid === 'spout';
    if (flowRef.current) flowRef.current.root.visible = lid === 'flow';
    if (cstrawRef.current) cstrawRef.current.root.visible = lid === 'cstraw';
    requestRenderRef.current();
  }, [lid]);

  useEffect(() => {
    const spec = LIZZARD_650_FINISHES.find((f) => f.id === finishId);
    if (!spec) return;
    flaskRef.current?.applyFinish(spec);
    requestRenderRef.current();
  }, [finishId]);

  useEffect(() => {
    const spout = spoutRef.current;
    const color = SPOUT_LID_COLORS.find((c) => c.id === spoutColor);
    if (spout && color) spout.applyColor(color);
    spout?.setHandleVariant(spoutHandle);
    requestRenderRef.current();
  }, [spoutColor, spoutHandle]);

  useEffect(() => {
    const band = SILICONE_BAND_COLORS.find((c) => c.id === bandColor);
    spoutRef.current?.applyBandColor(band ?? SILICONE_BAND_COLORS[0]);
    spoutRef.current?.setBandSlipFactor(bandOn ? 0 : 1);
    requestRenderRef.current();
  }, [bandColor, bandOn]);

  useEffect(() => {
    const color = CSTRAW_LID_COLORS.find((c) => c.id === cstrawColor);
    if (color) cstrawRef.current?.applyColor(color);
    requestRenderRef.current();
  }, [cstrawColor]);

  useEffect(() => {
    const bumper = bumperRef.current;
    if (!bumper) return;
    if (!bumperId) {
      bumper.root.visible = false;
    } else {
      const spec = SILICONE_BUMPER_COLORS.find((c) => c.id === bumperId);
      if (spec) bumper.applyColor(spec);
      bumper.root.visible = true;
      bumper.setSlipOffFactor(0);
    }
    requestRenderRef.current();
  }, [bumperId]);

  useEffect(() => {
    const t = openPct / 100;
    flaskRef.current?.setSpoutOpenFactor(lid === 'chug' ? t : 0);
    flaskRef.current?.setHandleAngleDeg(lid === 'chug' ? handleDeg : 8);
    spoutRef.current?.setOpenFactor(lid === 'spout' ? t : 0);
    spoutRef.current?.setHandleAngleDeg(lid === 'spout' ? handleDeg : 54);
    flowRef.current?.setCapOpenFactor(lid === 'flow' ? t : 0);
    flowRef.current?.setHandleAngleDeg(lid === 'flow' ? handleDeg : 90);
    cstrawRef.current?.setStrawOpenFactor(lid === 'cstraw' ? t : 0);
    cstrawRef.current?.setHandleAngleDeg(lid === 'cstraw' ? handleDeg : 24);
    requestRenderRef.current();
  }, [openPct, handleDeg, lid]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (controls) controls.autoRotate = turntable;
    requestRenderRef.current();
  }, [turntable]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const software = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !software,
        powerPreference: 'high-performance',
      });
    } catch (err) {
      setWebglError(err instanceof Error ? err.message : 'WebGL failed to start.');
      return;
    }

    renderer.setPixelRatio(software ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.AgXToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = !software;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    const env = createNaturalSceneAssets(renderer);
    envRef.current = env;

    const camera = new THREE.PerspectiveCamera(
      34,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.08,
      80
    );
    camera.position.set(...LOOKS.flask.position);
    cameraRef.current = camera;

    const key = new THREE.DirectionalLight(0xfffcf7, 2.35);
    key.position.set(4.2, 6.2, 5.4);
    scene.add(key);
    const hemi = new THREE.HemisphereLight(0xdfe6f0, 0x1a1c20, 0.34);
    scene.add(hemi);
    const rim = new THREE.DirectionalLight(0xe4ecfa, 0.55);
    rim.position.set(-5.8, 5.0, -4.6);
    scene.add(rim);
    const fill = new THREE.DirectionalLight(0xffffff, 0.16);
    fill.position.set(-3.2, 2.2, 6.8);
    scene.add(fill);
    const under = new THREE.DirectionalLight(0xeef2f8, 0.65);
    under.position.set(1.8, -6.2, 2.6);
    scene.add(under);
    const softboxes: THREE.RectAreaLight[] = [];
    if (!software) {
      RectAreaLightUniformsLib.init();
      const strip = new THREE.RectAreaLight(0xffffff, 2.8, 1.35, 7.2);
      strip.position.set(2.55, 3.1, 4.4);
      strip.lookAt(0, 2.95, 0);
      scene.add(strip);
      softboxes.push(strip);
    }
    lightsRef.current = { key, hemi, rim, fill, under, softboxes };

    const maxAniso = software ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const flaskTex = createLizzardTextures(maxAniso);
    const flowTex = createFlowLidTextures(maxAniso);
    const finish = LIZZARD_650_FINISHES.find((f) => f.id === 'black') ?? LIZZARD_650_FINISHES[0];

    const flask = createLizzardBottle(flaskTex, finish);
    flask.setLidVisible(true);
    flask.setHandleAngleDeg(8);
    flaskRef.current = flask;
    scene.add(flask.root);

    const spout = createStandaloneSpoutLid(flaskTex, flowTex, SPOUT_LID_COLORS[0], 'easy-grip');
    seatLid(spout.root);
    spout.applyBandColor(SILICONE_BAND_COLORS[0]);
    spout.setBandSlipFactor(0);
    spout.setHandleAngleDeg(54);
    spoutRef.current = spout;
    scene.add(spout.root);

    const flow = createFlowLid(flowTex);
    seatLid(flow.root);
    flow.setShowStraw(true);
    flow.setHandleAngleDeg(90);
    flowRef.current = flow;
    scene.add(flow.root);

    const cstraw = createStandaloneCStrawLid(flowTex, CSTRAW_LID_COLORS[0]);
    seatLid(cstraw.root);
    cstraw.setShowStraw(true);
    cstraw.setHandleAngleDeg(24);
    cstrawRef.current = cstraw;
    scene.add(cstraw.root);

    const bumper = createLizzardSiliconeBumperRig(
      SILICONE_BUMPER_COLORS[0],
      DEFAULT_SILICONE_BUMPER_DIMS,
      maxAniso
    );
    bumper.root.position.y = -DEFAULT_SILICONE_BUMPER_DIMS.soleThickness;
    bumper.root.visible = false;
    bumperRef.current = bumper;
    scene.add(bumper.root);

    loadLizzardLogoImage()
      .then((img) => {
        flask.setEmbossedLogoFromImage(img, maxAniso);
        spout.setLogoFromImage(img, maxAniso);
        flow.setLogoFromImage(img, maxAniso);
        bumper.setDebossedLogoFromImage(img, maxAniso);
        requestRenderRef.current();
      })
      .catch(() => {});

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...LOOKS.flask.target);
    controls.enableDamping = !software;
    controls.dampingFactor = 0.07;
    controls.screenSpacePanning = true;
    controls.minDistance = 1.3;
    controls.maxDistance = 18;
    controls.minPolarAngle = 0;
    controls.maxPolarAngle = Math.PI;
    controls.autoRotateSpeed = 1.4;
    controls.update();
    controlsRef.current = controls;

    let raf = 0;
    let dead = false;
    let last = performance.now();
    const tick = (now: number) => {
      raf = 0;
      if (dead) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      let more = false;
      if (animating.current && camGoalPos.current && camGoalTarget.current) {
        const a = 1 - Math.exp(-7.5 * dt);
        camera.position.lerp(camGoalPos.current, a);
        controls.target.lerp(camGoalTarget.current, a);
        if (camera.position.distanceToSquared(camGoalPos.current) < 0.0004) {
          camera.position.copy(camGoalPos.current);
          controls.target.copy(camGoalTarget.current);
          animating.current = false;
        } else {
          more = true;
        }
      }
      const before = camera.position.clone();
      controls.update();
      if (before.distanceToSquared(camera.position) > 1e-7 || turntableRef.current) more = true;
      renderer.render(scene, camera);
      if (more && !software) raf = requestAnimationFrame(tick);
    };
    const requestRender = () => {
      if (dead || raf !== 0) return;
      raf = requestAnimationFrame(tick);
    };
    requestRenderRef.current = requestRender;
    controls.addEventListener('start', () => {
      animating.current = false;
    });
    controls.addEventListener('change', requestRender);

    const resize = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect) return;
      camera.aspect = Math.max(1, rect.width) / Math.max(1, rect.height);
      camera.updateProjectionMatrix();
      renderer.setSize(Math.max(1, rect.width), Math.max(1, rect.height), false);
      requestRender();
    });
    resize.observe(container);

    applyScene(sceneIdRef.current);
    renderer.render(scene, camera);

    return () => {
      dead = true;
      if (raf) cancelAnimationFrame(raf);
      resize.disconnect();
      controls.dispose();
      flask.dispose();
      spout.dispose();
      flow.dispose();
      cstraw.dispose();
      bumper.dispose();
      env.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      flaskRef.current = null;
      spoutRef.current = null;
      flowRef.current = null;
      cstrawRef.current = null;
      bumperRef.current = null;
    };
  }, [applyScene]);

  const lightUi = (NATURAL_SCENES.find((s) => s.id === sceneId) ?? NATURAL_SCENES[0]).isLightUi;
  const ink = lightUi ? 'text-zinc-950' : 'text-white';
  const chip = lightUi
    ? 'bg-white text-zinc-800 border-zinc-300 hover:border-zinc-500'
    : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:border-zinc-500';

  const pickLid = (next: LidKind) => {
    setLid(next);
    setOpenPct(0);
    setHandleDeg(next === 'flow' ? 90 : next === 'spout' ? 54 : next === 'cstraw' ? 24 : 8);
    lookAt(next === 'none' ? 'flask' : 'lid');
  };

  return (
    <section
      aria-label="Lizzard flask and lid fit"
      className="relative w-full rounded-2xl overflow-hidden border border-zinc-800/90 bg-white"
      style={{ height: 'calc(100vh - 108px)', minHeight: '640px' }}
    >
      <div ref={containerRef} className="absolute inset-0" />
      {webglError && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-zinc-950 text-zinc-200 text-sm p-6">
          {webglError}
        </div>
      )}

      <div className="pointer-events-none absolute top-5 left-5 z-10">
        <div className={`text-[11px] font-mono uppercase tracking-[0.16em] ${lightUi ? 'text-zinc-500' : 'text-zinc-400'}`}>
          Lizzard · one flask, swap the lid
        </div>
        <h1 className={`text-xl md:text-2xl font-semibold tracking-tight mt-0.5 ${ink}`}>
          {LID_LABEL[lid]}
        </h1>
      </div>

      <div className="absolute top-5 right-5 z-10 flex items-center gap-2">
        <div className={`inline-flex rounded-lg border p-0.5 ${lightUi ? 'bg-white border-zinc-300' : 'bg-zinc-900 border-zinc-700'}`}>
          <button type="button" onClick={() => setTool('orbit')} className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md cursor-pointer ${tool === 'orbit' ? 'bg-zinc-950 text-white' : ink}`}>
            <Orbit className="w-3.5 h-3.5" /> Orbit
          </button>
          <button type="button" onClick={() => setTool('pan')} className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md cursor-pointer ${tool === 'pan' ? 'bg-zinc-950 text-white' : ink}`}>
            <Hand className="w-3.5 h-3.5" /> Hand
          </button>
        </div>
        <button type="button" onClick={() => lookAt('flask')} className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg border cursor-pointer ${chip}`}>
          <RotateCcw className="w-3.5 h-3.5" /> Whole flask
        </button>
        <button type="button" onClick={() => setTurntable((v) => !v)} className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg border cursor-pointer ${turntable ? 'bg-blue-600 text-white border-blue-500' : chip}`}>
          <RotateCw className="w-3.5 h-3.5" /> Spin
        </button>
      </div>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-32px)] max-w-[1040px]">
        <div className="bg-[#0B0B0F] border border-zinc-800 rounded-xl shadow-2xl px-4 py-3 flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 mr-1">On the flask</span>
            {(Object.keys(LID_LABEL) as LidKind[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => pickLid(id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md border cursor-pointer ${
                  lid === id
                    ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                    : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-600'
                }`}
              >
                {LID_LABEL[id]}
              </button>
            ))}
          </div>

          {lid === 'spout' && (
            <SwatchRow label="Spout">
              {SPOUT_LID_COLORS.map((c) => (
                <Swatch key={c.id} hex={c.swatchHex} label={c.label} on={c.id === spoutColor} onClick={() => setSpoutColor(c.id)} />
              ))}
              <button type="button" onClick={() => setSpoutHandle((h) => (h === 'easy-grip' ? 'classic' : 'easy-grip'))} className="px-2.5 py-1 text-[11px] rounded-md border border-zinc-700 text-zinc-200 cursor-pointer">
                {spoutHandle === 'easy-grip' ? 'Easy Grip' : 'Classic handle'}
              </button>
              <button type="button" onClick={() => setBandOn((v) => !v)} className={`px-2.5 py-1 text-[11px] rounded-md border cursor-pointer ${bandOn ? 'bg-zinc-100 text-zinc-950 border-zinc-100' : 'border-zinc-700 text-zinc-300'}`}>
                {bandOn ? 'Band on' : 'Band off'}
              </button>
            </SwatchRow>
          )}
          {lid === 'spout' && bandOn && (
            <SwatchRow label="Band">
              {SILICONE_BAND_COLORS.map((c) => (
                <Swatch key={c.id} hex={c.swatchHex} label={c.label} on={c.id === bandColor} onClick={() => setBandColor(c.id)} />
              ))}
            </SwatchRow>
          )}
          {lid === 'cstraw' && (
            <SwatchRow label="C-Straw">
              {CSTRAW_LID_COLORS.map((c) => (
                <Swatch key={c.id} hex={c.swatchHex} label={c.label} on={c.id === cstrawColor} onClick={() => setCstrawColor(c.id)} />
              ))}
            </SwatchRow>
          )}

          {lid !== 'none' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Slider label={lid === 'chug' || lid === 'spout' ? 'Open' : lid === 'flow' ? 'Flip cap' : 'Flip straw'} value={openPct} max={100} suffix="%" onChange={setOpenPct} />
              <Slider label="Handle" value={handleDeg} max={lid === 'flow' ? 180 : 165} suffix="°" onChange={setHandleDeg} />
            </div>
          )}

          <SwatchRow label="Flask">
            {LIZZARD_650_FINISHES.map((f) => (
              <Swatch
                key={f.id}
                hex={f.swatchCss ?? f.swatchHex}
                label={f.label}
                on={f.id === finishId}
                onClick={() => {
                  setFinishId(f.id);
                  setLid('none');
                  setOpenPct(0);
                  lookAt('flask');
                }}
              />
            ))}
          </SwatchRow>

          <SwatchRow label="Bumper">
            <button type="button" onClick={() => { setBumperId(null); lookAt('flask'); }} className={`px-2.5 py-1 text-[11px] rounded-md border cursor-pointer ${bumperId === null ? 'bg-zinc-100 text-zinc-950 border-zinc-100' : 'border-zinc-700 text-zinc-300'}`}>
              Off
            </button>
            {SILICONE_BUMPER_COLORS.map((c) => (
              <Swatch key={c.id} hex={c.swatchHex} label={c.label} on={c.id === bumperId} onClick={() => { setBumperId(c.id); lookAt('foot'); }} />
            ))}
          </SwatchRow>

          <div className="flex flex-wrap gap-1.5">
            <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 mr-1">Light</span>
            {NATURAL_SCENES.map((s) => (
              <button key={s.id} type="button" onClick={() => setSceneId(s.id)} className={`px-2.5 py-1 text-[11px] rounded-md border cursor-pointer ${sceneId === s.id ? 'bg-zinc-100 text-zinc-950 border-zinc-100' : 'bg-zinc-950 text-zinc-400 border-zinc-800'}`}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

function SwatchRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 mr-1 w-14">{label}</span>
      {children}
    </div>
  );
}

function Swatch({ hex, label, on, onClick }: { hex: string; label: string; on: boolean; onClick: () => void }) {
  return (
    <button type="button" title={label} onClick={onClick} className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] border cursor-pointer ${on ? 'bg-zinc-100 text-zinc-950 border-zinc-100' : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-600'}`}>
      <span className="w-2.5 h-2.5 rounded-full border border-white/30 shrink-0" style={{ background: hex }} />
      <span className="hidden lg:inline">{label}</span>
    </button>
  );
}

function Slider({ label, value, max, suffix, onChange }: { label: string; value: number; max: number; suffix: string; onChange: (n: number) => void }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="flex justify-between text-[11px] font-mono text-zinc-400">
        <span>{label}</span>
        <span className="text-zinc-200 tabular-nums">{Math.round(value)}{suffix}</span>
      </span>
      <input type="range" min={0} max={max} step={1} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full" />
    </label>
  );
}
