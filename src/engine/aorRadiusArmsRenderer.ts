import * as THREE from 'three';
import {
  RadiusArmAssembly,
  RadiusArmSharedAssets,
  applyPowderCoatFinish,
  createRadiusArmAssembly,
  createRadiusArmSharedAssets,
} from './aorRadiusArmModel';
import {
  AOR_COLOUR_PRESETS,
  AOR_RADIUS_ARMS_DURATION,
  AorColourPreset,
  AorRadiusArmsCustomCopy,
  AorRadiusArmsLayerFlags,
  DEFAULT_AOR_RADIUS_ARMS_COPY,
  DEFAULT_AOR_RADIUS_ARMS_LAYERS,
} from './aorRadiusArmsTimeline';
import { clamp, invLerp, lerp } from './timeline';

/**
 * Projects 86 & 87 — Absolute Offroad · Toyota Land Cruiser Radius Arms
 * Pure Three.js WebGL 3D Commercial Engine (Native 9:16 & Native 4:5).
 *
 * - Zero flat 2D image cutouts: every radius arm is a CAD-accurate 3D extruded steel mesh
 *   with 3 hollow chamfered bushing sleeves, weld collars, and raised 3D ABSOLUTE OFFROAD
 *   stencil badges on both faces.
 * - Custom automotive studio softbox PMREM environment + 3-point shadow-casting studio rig.
 * - True 3D glossy liquid paint splash ribbons (TubeGeometry) + 64 glossy 3D droplets
 *   (InstancedMesh) exploding around the rotating 3D Hero arm in Shot 7 — with ZERO text
 *   or logo outro overlay (pure product cinema matching the reference video).
 * - Live Any-Colour powder-coat switching + interactive 3D camera inspection modes.
 */

const DEG = Math.PI / 180;

// ── Easing Curves ────────────────────────────────────────────────────────────

function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

function easeInCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * c;
}

function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeOutExpo(t: number): number {
  const c = clamp(t, 0, 1);
  return c === 1 ? 1 : 1 - Math.pow(2, -10 * c);
}

function easeOutBack(t: number, s = 1.35): number {
  const c = clamp(t, 0, 1) - 1;
  return 1 + (s + 1) * c * c * c + s * c * c;
}

function easeBounceSettle(t: number): number {
  const c = clamp(t, 0, 1);
  if (c < 0.52) {
    const p = c / 0.52;
    return p * p;
  }
  if (c < 0.78) {
    const p = (c - 0.52) / 0.26;
    return 1 - Math.sin(p * Math.PI) * 0.14;
  }
  const p = (c - 0.78) / 0.22;
  return 1 - Math.sin(p * Math.PI) * 0.035;
}

// ── Colour Math Helpers ──────────────────────────────────────────────────────

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [67, 214, 44];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }
  return [h, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const hue2rgb = (p: number, q: number, tIn: number) => {
    let t = tIn;
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, h) * 255),
    Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0'))
      .join('')
  );
}

function shiftLightnessHex(hex: string, deltaL: number, deltaS = 0): string {
  const [r, g, b] = hexToRgb(hex);
  const [h, s, l] = rgbToHsl(r, g, b);
  const [nr, ng, nb] = hslToRgb(h, clamp(s + deltaS, 0, 1), clamp(l + deltaL, 0.04, 0.96));
  return rgbToHex(nr, ng, nb);
}

export function resolveActiveHeroPreset(copy: AorRadiusArmsCustomCopy): AorColourPreset {
  if (copy.heroColourId && copy.heroColourId !== 'custom') {
    const found = AOR_COLOUR_PRESETS.find((p) => p.id === copy.heroColourId);
    if (found) return found;
  }
  const hex = copy.customHex || '#FF1F7A';
  const [r, g, b] = hexToRgb(hex);
  const relLum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return {
    id: 'custom',
    label: 'Custom Powder Coat',
    shortLabel: 'CUSTOM COLOUR',
    hex,
    backdropHex: shiftLightnessHex(hex, relLum > 0.65 ? -0.06 : 0.02, 0.06),
    splashHex: shiftLightnessHex(hex, 0.15, 0.1),
    splashHighlightHex: shiftLightnessHex(hex, 0.36, -0.04),
    texturedDefault: false,
    lightBackdrop: relLum > 0.72,
  };
}

// ── Software WebGL Probe (Three.js Skill Standard) ───────────────────────────

let cachedSoftGl: boolean | null = null;
function detectSoftwareGl(): boolean {
  if (cachedSoftGl !== null) return cachedSoftGl;
  if (typeof document === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) {
      cachedSoftGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftGl;
  } catch {
    cachedSoftGl = false;
    return false;
  }
}

// ── Custom Automotive Commercial Softbox PMREM Environment ───────────────────

function buildAutomotiveStudioEnv(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xe6eaef);

  const addPanel = (
    w: number,
    h: number,
    pos: [number, number, number],
    rot: [number, number, number],
    colorHex: number,
    intensity = 1
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const col = new THREE.Color(colorHex).multiplyScalar(intensity);
    const mat = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.rotation.set(rot[0], rot[1], rot[2]);
    envScene.add(mesh);
  };

  // Wide overhead commercial softbox bank (gives crisp specular ribbons across curved steel bevels)
  addPanel(22, 12, [0, 9.5, 2.0], [Math.PI * 0.46, 0, 0], 0xffffff, 2.6);
  // Front-top grazing strip light (lights up the recessed ABSOLUTE OFFROAD stencil badge!)
  addPanel(16, 4.8, [0, 5.5, 9.8], [0.44, 0, 0], 0xfffcf5, 2.4);
  // Cool side wrap softboxes for crisp 3D cylinder highlights on the 3 bushing sleeves
  addPanel(10, 14, [-9.6, 1.5, 4.2], [0, Math.PI * 0.36, 0], 0xf0f6ff, 2.1);
  addPanel(10, 14, [9.6, 1.5, 4.2], [0, -Math.PI * 0.36, 0], 0xf0f6ff, 2.1);
  // Studio bounce floor fill so undersides of bushing eyes retain realistic sheen
  addPanel(24, 16, [0, -8.5, 2.0], [-Math.PI * 0.5, 0, 0], 0xdce2ea, 1.25);
  // Negative-fill dark contrast flags for razor-sharp chrome/clearcoat definition
  addPanel(3.8, 14, [-5.8, 0.2, 7.8], [0, 0.45, 0], 0x101318, 1.0);
  addPanel(3.8, 14, [5.8, 0.2, 7.8], [0, -0.45, 0], 0x101318, 1.0);

  const rt = pmrem.fromScene(envScene, 0.025);
  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      (obj.material as THREE.Material).dispose();
    }
  });
  pmrem.dispose();
  return rt.texture;
}

// ── 3D Glossy Liquid Paint Splash Assembly (Shot 7 · 9.27s – 11.00s) ────────

interface SplashDropSpec {
  dir: THREE.Vector3;
  baseDist: number;
  maxDist: number;
  scale: THREE.Vector3;
  delay: number;
  spin: THREE.Vector3;
}

interface LiquidSplash3D {
  group: THREE.Group;
  ribbons: THREE.Mesh[];
  dropletsMesh: THREE.InstancedMesh;
  dropletSpecs: SplashDropSpec[];
  liquidMat: THREE.MeshPhysicalMaterial;
  highlightMat: THREE.MeshPhysicalMaterial;
}

/**
 * Builds a tapered organic 3D liquid splash ribbon mesh along a curved 3D spline
 * so the paint burst wraps in real 3D space both behind and in front of the radius arm!
 */
function buildTaperedSplashRibbonGeo(
  points: THREE.Vector3[],
  baseRadius: number,
  tubularSegments = 26,
  radialSegments = 10
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(tubularSegments, false);

  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const P = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments;
    curve.getPointAt(u, P);
    N.copy(frames.normals[i]);
    B.copy(frames.binormals[i]);

    // Thick splash sheet at root, pinches smoothly, swells into a glossy teardrop bulb near tip!
    const bulb = Math.exp(-Math.pow((u - 0.88) / 0.11, 2)) * 0.45;
    const taper = Math.pow(1 - u, 0.68) * (1 - Math.pow(u, 8)) + bulb * (1 - Math.pow(u, 14));
    const r = Math.max(0.004, baseRadius * clamp(taper, 0.02, 1.35));

    // Slight ribbon flattening for fluid-sheet realism
    const flatX = 1.35 - u * 0.35;
    const flatY = 0.68 + u * 0.32;

    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const cos = Math.cos(v) * flatX;
      const sin = Math.sin(v) * flatY;
      const vx = P.x + r * (cos * N.x + sin * B.x);
      const vy = P.y + r * (cos * N.y + sin * B.y);
      const vz = P.z + r * (cos * N.z + sin * B.z);
      verts.push(vx, vy, vz);
      uvs.push(u, j / radialSegments);
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createLiquidSplash3D(): LiquidSplash3D {
  const group = new THREE.Group();

  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#B6F527'),
    metalness: 0.06,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 1.0,
    envMapIntensity: 1.85,
  });

  const highlightMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#E8FF85'),
    metalness: 0.08,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    reflectivity: 1.0,
    envMapIntensity: 2.0,
  });

  const ribbons: THREE.Mesh[] = [];
  const ribbonCount = 18;
  for (let i = 0; i < ribbonCount; i++) {
    const angle = (i / ribbonCount) * Math.PI * 2 + Math.sin(i * 2.7) * 0.14;
    const len = 2.05 + ((i * 37) % 100) / 85;
    const zWave = i % 4 === 0 ? 0.62 : -0.58 + ((i * 23) % 100) / 140;
    const curl = (i % 2 === 0 ? 1 : -1) * (0.36 + ((i * 29) % 100) / 210);

    const p0 = new THREE.Vector3(Math.cos(angle) * 0.25, Math.sin(angle) * 0.25, zWave * 0.22);
    const p1 = new THREE.Vector3(
      Math.cos(angle + curl * 0.25) * len * 0.42,
      Math.sin(angle + curl * 0.25) * len * 0.42,
      zWave * 0.72
    );
    const p2 = new THREE.Vector3(
      Math.cos(angle + curl * 0.62) * len * 0.76,
      Math.sin(angle + curl * 0.62) * len * 0.76,
      zWave * 0.96
    );
    const p3 = new THREE.Vector3(
      Math.cos(angle + curl * 0.92) * len,
      Math.sin(angle + curl * 0.92) * len,
      zWave * 0.65
    );

    const baseR = 0.2 + ((i * 41) % 100) / 680;
    const geo = buildTaperedSplashRibbonGeo([p0, p1, p2, p3], baseR, 24, 10);
    const mesh = new THREE.Mesh(geo, i % 3 === 0 ? highlightMat : liquidMat);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    group.add(mesh);
    ribbons.push(mesh);
  }

  // 64 high-speed glossy 3D liquid droplets via InstancedMesh (zero draw-call overhead!)
  const dropGeo = new THREE.SphereGeometry(0.11, 16, 12);
  const dropletCount = 64;
  const dropletsMesh = new THREE.InstancedMesh(dropGeo, highlightMat, dropletCount);
  dropletsMesh.frustumCulled = false;

  const dropletSpecs: SplashDropSpec[] = [];
  for (let i = 0; i < dropletCount; i++) {
    const theta = ((i * 137.508) % 360) * DEG;
    const zSpread = (((i * 47) % 100) / 50 - 1) * 0.58;
    const dir = new THREE.Vector3(Math.cos(theta), Math.sin(theta), zSpread).normalize();
    const s = 0.42 + ((i * 53) % 100) / 85;
    dropletSpecs.push({
      dir,
      baseDist: 0.75 + ((i * 19) % 100) / 140,
      maxDist: 2.35 + ((i * 61) % 100) / 52,
      scale: new THREE.Vector3(s * 1.45, s * 0.92, s * 0.92),
      delay: ((i * 17) % 100) / 520,
      spin: new THREE.Vector3((i % 5) * 0.4, (i % 7) * 0.35, theta),
    });
  }
  group.add(dropletsMesh);
  group.visible = false;

  return {
    group,
    ribbons,
    dropletsMesh,
    dropletSpecs,
    liquidMat,
    highlightMat,
  };
}

// ── Reusable Zero-GC Scratch Objects ─────────────────────────────────────────

const _dummy = new THREE.Object3D();
const _targetPos = new THREE.Vector3();
const _lookAt = new THREE.Vector3();
const _colorScratch = new THREE.Color();

// ── Main Three.js WebGL Studio Commercial Engine ─────────────────────────────

class AorRadiusArmsWebGLEngine {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private studioEnv: THREE.Texture;
  private shared: RadiusArmSharedAssets;
  private softGl: boolean;

  // 6 real 3D Radius Arm assemblies (Hero + 5 lineup/carousel siblings)
  private arms: RadiusArmAssembly[];
  private floorMesh: THREE.Mesh;
  private floorMat: THREE.ShadowMaterial;
  private splash3D: LiquidSplash3D;

  private keyLight: THREE.DirectionalLight;
  private fillLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;

  private lastW = 0;
  private lastH = 0;

  constructor() {
    this.softGl = detectSoftwareGl();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.softGl,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = !this.softGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setClearColor(0x000000, 0);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, 9 / 16, 0.1, 80);

    this.studioEnv = buildAutomotiveStudioEnv(this.renderer);
    this.scene.environment = this.studioEnv;

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.shared = createRadiusArmSharedAssets(maxAniso);

    // 3-Point Commercial Automotive Studio Lighting Rig
    this.hemiLight = new THREE.HemisphereLight(0xf6f9ff, 0xcfd6df, 0.72);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfffaf2, 2.35);
    this.keyLight.position.set(4.5, 9.2, 7.5);
    this.keyLight.castShadow = !this.softGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 26;
    const d = 6.2;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0004;
    this.keyLight.shadow.normalBias = 0.025;
    this.keyLight.shadow.radius = 3.5;
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.DirectionalLight(0xdfeeff, 1.05);
    this.fillLight.position.set(-7.5, 3.8, 5.2);
    this.scene.add(this.fillLight);

    this.rimLight = new THREE.DirectionalLight(0xffffff, 1.35);
    this.rimLight.position.set(0.5, 5.5, -8.5);
    this.scene.add(this.rimLight);

    // Transparent shadow-catching cyclorama studio floor
    this.floorMat = new THREE.ShadowMaterial({ opacity: 0.24 });
    const floorGeo = new THREE.PlaneGeometry(36, 28);
    floorGeo.rotateX(-Math.PI * 0.5);
    this.floorMesh = new THREE.Mesh(floorGeo, this.floorMat);
    this.floorMesh.position.y = -2.35;
    this.floorMesh.receiveShadow = true;
    this.scene.add(this.floorMesh);

    // Build 6 distinct 3D Radius Arms:
    // [0] = Hero (dynamic colour), [1..5] = Custom palette siblings
    const initConfigs: [string, boolean][] = [
      ['#43D62C', false], // 0: Hero
      ['#1E2126', true],  // 1: Textured Satin Black
      ['#0C6CE3', false], // 2: Electric Cobalt Blue
      ['#D41926', false], // 3: Candy Racing Red
      ['#F2C100', false], // 4: Signal Yellow
      ['#F25A08', false], // 5: Safety Metallic Orange
    ];
    this.arms = initConfigs.map(([hex, textured]) => {
      const a = createRadiusArmAssembly(this.shared, hex, textured);
      this.scene.add(a.root);
      return a;
    });

    // True 3D glossy liquid paint splash burst
    this.splash3D = createLiquidSplash3D();
    this.scene.add(this.splash3D.group);
  }

  private ensureSize(w: number, h: number): void {
    const rw = Math.max(2, Math.round(w));
    const rh = Math.max(2, Math.round(h));
    if (rw !== this.lastW || rh !== this.lastH) {
      this.lastW = rw;
      this.lastH = rh;
      this.renderer.setPixelRatio(1);
      this.renderer.setSize(rw, rh, false);
      this.camera.aspect = rw / rh;
      this.camera.updateProjectionMatrix();
    }
  }

  private hideAllArms(): void {
    for (const a of this.arms) {
      a.root.visible = false;
      a.root.scale.setScalar(1);
    }
  }

  private resolveHeroTextured(preset: AorColourPreset, copy: AorRadiusArmsCustomCopy): boolean {
    if (copy.finishStyle === 'hammer') return true;
    if (copy.finishStyle === 'gloss') return false;
    return Boolean(preset.texturedDefault);
  }

  /**
   * Synchronizes the 5-arm lineup colours so the Hero arm always displays the user's
   * selected colour/finish while the 4 flanking arms display distinct contrasting colours.
   */
  private syncLineupPalette(heroPreset: AorColourPreset, copy: AorRadiusArmsCustomCopy): void {
    const heroTextured = this.resolveHeroTextured(heroPreset, copy);
    applyPowderCoatFinish(this.arms[0], this.shared, heroPreset.hex, heroTextured);

    const siblingPool = AOR_COLOUR_PRESETS.filter((p) => p.id !== heroPreset.id);
    for (let i = 1; i < this.arms.length; i++) {
      const sib = siblingPool[(i - 1) % siblingPool.length];
      applyPowderCoatFinish(this.arms[i], this.shared, sib.hex, Boolean(sib.texturedDefault));
    }
  }

  private updateLiquidSplash3D(progress: number, heroPreset: AorColourPreset, enabled: boolean): void {
    if (!enabled || progress <= 0.001) {
      this.splash3D.group.visible = false;
      return;
    }
    this.splash3D.group.visible = true;

    const expand = easeOutExpo(clamp(progress * 1.18, 0, 1));
    const drift = progress * 0.14;

    this.splash3D.liquidMat.color.set(heroPreset.splashHex);
    this.splash3D.highlightMat.color.set(heroPreset.splashHighlightHex);

    // Scale & gently rotate the entire 3D splash crown as it erupts outward
    const crownScale = 0.22 + expand * 0.92 + drift * 0.35;
    this.splash3D.group.scale.set(crownScale, crownScale, crownScale);
    this.splash3D.group.rotation.set(
      Math.sin(progress * 1.4) * 0.08,
      progress * 0.38,
      -0.12 + progress * 0.18
    );

    // Update all 64 instanced 3D droplets ballistically (zero GC!)
    const specs = this.splash3D.dropletSpecs;
    for (let i = 0; i < specs.length; i++) {
      const sp = specs[i];
      const dp = easeOutCubic(clamp((progress - sp.delay) * 1.38, 0, 1));
      const dist = lerp(sp.baseDist, sp.maxDist, dp) * (0.85 + drift * 0.45);
      _targetPos.copy(sp.dir).multiplyScalar(dist);
      _targetPos.y -= dp * dp * 0.24; // subtle ballistic gravity drop
      _dummy.position.copy(_targetPos);
      _dummy.rotation.set(
        sp.spin.x + progress * 2.2,
        sp.spin.y + progress * 1.8,
        sp.spin.z
      );
      const sPop = clamp(dp * 1.5, 0, 1);
      _dummy.scale.set(sp.scale.x * sPop, sp.scale.y * sPop, sp.scale.z * sPop);
      _dummy.updateMatrix();
      this.splash3D.dropletsMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.splash3D.dropletsMesh.instanceMatrix.needsUpdate = true;
  }

  public renderTo2DCanvas(
    ctx: CanvasRenderingContext2D,
    t: number,
    width: number,
    height: number,
    layersInput?: Partial<AorRadiusArmsLayerFlags>,
    copyInput?: Partial<AorRadiusArmsCustomCopy>
  ): void {
    this.ensureSize(width, height);

    const layers: AorRadiusArmsLayerFlags = {
      ...DEFAULT_AOR_RADIUS_ARMS_LAYERS,
      ...layersInput,
    };
    const copy: AorRadiusArmsCustomCopy = {
      ...DEFAULT_AOR_RADIUS_ARMS_COPY,
      ...copyInput,
    };

    const time = clamp(t, 0, AOR_RADIUS_ARMS_DURATION);
    const is4x5 = height / width < 1.45;
    const heroPreset = resolveActiveHeroPreset(copy);

    this.hideAllArms();
    this.splash3D.group.visible = false;
    this.floorMesh.visible = false;
    this.syncLineupPalette(heroPreset, copy);

    // Helper for 2D studio backdrop & optional flash / directional streak
    let backdropMode: 'studio' | 'vibrant' | 'white-flash' = 'studio';
    let vibrantPulse = 0;
    let streakDx = 0;
    let streakDy = 0;

    // ── INTERACTIVE 3D INSPECTION MODES (Turntable / Axle Macro / Badge Macro) ──
    if (copy.cameraMode !== 'commercial') {
      backdropMode = 'studio';
      const hero = this.arms[0];
      hero.root.visible = true;
      hero.root.position.set(0, 0, 0);

      if (copy.cameraMode === 'turntable') {
        const spin = (time / AOR_RADIUS_ARMS_DURATION) * Math.PI * 2;
        hero.root.rotation.set(Math.sin(spin * 2) * 0.16, spin, -0.18);
        this.camera.fov = is4x5 ? 32 : 36;
        this.camera.position.set(0, 0.45, is4x5 ? 8.2 : 9.6);
        _lookAt.set(0, 0, 0);
      } else if (copy.cameraMode === 'axle-macro') {
        const sway = Math.sin((time / AOR_RADIUS_ARMS_DURATION) * Math.PI * 2);
        hero.root.rotation.set(0.18 + sway * 0.12, 0.55 + sway * 0.48, -0.06);
        this.camera.fov = 30;
        this.camera.position.set(-1.35 + sway * 0.4, 0.55, is4x5 ? 3.9 : 4.6);
        _lookAt.set(-1.38, 0.16, 0);
      } else {
        // 'badge-macro': dead-on cinematic glide across the raised ABSOLUTE OFFROAD stencil badge
        const sway = Math.sin((time / AOR_RADIUS_ARMS_DURATION) * Math.PI * 2);
        hero.root.rotation.set(0.08 + sway * 0.08, sway * 0.36, -0.08);
        this.camera.fov = 28;
        this.camera.position.set(0.68 + sway * 0.35, 0.18, is4x5 ? 3.2 : 3.8);
        _lookAt.set(0.66, 0.08, 0);
      }
      this.camera.updateProjectionMatrix();
      this.camera.lookAt(_lookAt);
    }

    // ── FULL 11.00s COMMERCIAL CHOREOGRAPHY (EXACT 7 SHOTS, ZERO OUTRO TEXT) ──
    else if (time < 1.6) {
      // SHOT 1 (0.00s – 1.60s): 5 3D Arms Tumble & Bounce into Symmetric V-Formation Lineup
      backdropMode = 'studio';
      this.floorMesh.visible = layers.floorShadows && !this.softGl;
      this.floorMesh.position.y = -2.36;

      const settleZoom =
        time > 1.05 ? lerp(0, 0.55, easeInOutCubic(invLerp(1.05, 1.6, time))) : 0;
      const baseCamZ = is4x5 ? 10.1 : 12.1;
      this.camera.fov = 34;
      this.camera.position.set(0, 0.12, baseCamZ - settleZoom);
      _lookAt.set(0, -0.08, 0);
      this.camera.updateProjectionMatrix();
      this.camera.lookAt(_lookAt);

      // 5 upright 3D arms in true V-depth (center hero closest in +Z, flanking arms stepped back in -Z)
      // Rotated -90° around Z so heavy dual front-axle bushing rings form the grounded sculptural base!
      const slots = [
        { armIdx: 0, x: 0, z: 0.9, scale: 1.0, yawDeg: -16, tiltDeg: -90, start: 0.0, dur: 0.42, fromX: 0, fromY: 6.2, spinY: 1.8, spinX: 0.8 },
        { armIdx: 2, x: 1.24, z: 0.15, scale: 0.94, yawDeg: -26, tiltDeg: -87.5, start: 0.09, dur: 0.62, fromX: 3.4, fromY: 5.8, spinY: -2.4, spinX: 1.2 },
        { armIdx: 3, x: 2.38, z: -0.65, scale: 0.88, yawDeg: -34, tiltDeg: -85, start: 0.22, dur: 0.64, fromX: 4.5, fromY: 5.6, spinY: -3.1, spinX: -1.1 },
        { armIdx: 1, x: -1.24, z: 0.15, scale: 0.94, yawDeg: 26, tiltDeg: -92.5, start: 0.34, dur: 0.62, fromX: -3.4, fromY: 5.8, spinY: 2.4, spinX: 1.2 },
        { armIdx: 4, x: -2.38, z: -0.65, scale: 0.88, yawDeg: 34, tiltDeg: -95, start: 0.48, dur: 0.64, fromX: -4.5, fromY: 5.6, spinY: 3.1, spinX: -1.1 },
      ];

      const xSpread = is4x5 ? 0.96 : 0.82;
      for (const s of slots) {
        const p = clamp((time - s.start) / s.dur, 0, 1);
        if (p <= 0) continue;
        const arm = this.arms[s.armIdx];
        arm.root.visible = true;
        arm.root.scale.setScalar(s.scale);

        const drop = easeBounceSettle(p);
        const horiz = easeOutCubic(p);
        const spinEase = easeOutCubic(p);

        const targetX = s.x * xSpread;
        const targetY = -2.35 + 2.34 * s.scale; // grounded cleanly on studio floor!
        arm.root.position.set(
          lerp(targetX + s.fromX, targetX, horiz),
          lerp(targetY + s.fromY, targetY, drop),
          s.z
        );
        arm.root.rotation.set(
          lerp(s.spinX, 0.04, spinEase),
          lerp(s.yawDeg * DEG + s.spinY, s.yawDeg * DEG, spinEase),
          lerp((s.tiltDeg + (s.fromX >= 0 ? 32 : -32)) * DEG, s.tiltDeg * DEG, spinEase)
        );
      }
    } else if (time < 3.55) {
      // SHOT 2 (1.60s – 3.55s): 3D Smash-Zoom -> Zero-Gravity Floating 3D Diagonal Trio
      backdropMode = 'studio';
      this.floorMesh.visible = false;

      if (time < 1.76) {
        // Rapid 3D camera smash-zoom right through center Hero arm
        const zp = easeInCubic(invLerp(1.6, 1.76, time));
        const hero = this.arms[0];
        hero.root.visible = true;
        hero.root.position.set(0, 0, 0);
        hero.root.rotation.set(0, lerp(-16 * DEG, 12 * DEG, zp), -90 * DEG);
        this.camera.fov = lerp(34, 48, zp);
        this.camera.position.set(0, 0, lerp(is4x5 ? 9.5 : 11.4, 2.5, zp));
        _lookAt.set(0, 0, 0);
        this.camera.updateProjectionMatrix();
        this.camera.lookAt(_lookAt);
        streakDy = layers.motionBlurWhips ? height * 0.055 * (0.35 + zp) : 0;
      } else {
        // Weightless 3D floating diagonal trio with genuine 3D yaw/pitch softbox glint!
        const phase = clamp(invLerp(1.76, 3.55, time), 0, 1);
        this.camera.fov = 34;
        this.camera.position.set(
          Math.sin(phase * Math.PI) * 0.4,
          0.18,
          lerp(is4x5 ? 9.4 : 11.2, is4x5 ? 7.6 : 9.1, easeOutCubic(phase))
        );
        _lookAt.set(0, 0, 0);
        this.camera.updateProjectionMatrix();
        this.camera.lookAt(_lookAt);

        // Front Hero arm drifting diagonally across center with rich 3D yaw revealing cylindrical bores & badge!
        const hero = this.arms[0];
        hero.root.visible = true;
        hero.root.position.set(
          Math.sin(phase * Math.PI) * 0.14,
          Math.cos(phase * Math.PI * 1.1) * 0.15,
          0.95
        );
        hero.root.rotation.set(
          lerp(0.24, -0.14, easeInOutCubic(phase)),
          lerp(-0.46, 0.36, easeInOutCubic(phase)),
          lerp(-38 * DEG, -24 * DEG, easeInOutCubic(phase))
        );

        // 2 Flanking 3D arms emerge gracefully from behind Hero in true 3D Z-parallax!
        const flankP = easeOutCubic(invLerp(2.12, 3.45, time));
        if (flankP > 0.005) {
          const leftArm = this.arms[1];
          leftArm.root.visible = true;
          leftArm.root.scale.setScalar(0.84);
          leftArm.root.position.set(
            lerp(-0.35, is4x5 ? -1.85 : -1.55, flankP),
            lerp(0.15, -0.45, flankP),
            lerp(0.1, -1.15, flankP)
          );
          leftArm.root.rotation.set(
            lerp(0.4, 0.12, flankP),
            lerp(0.85, 0.42, flankP),
            lerp(-64 * DEG, -76 * DEG, flankP)
          );

          const rightArm = this.arms[2];
          rightArm.root.visible = true;
          rightArm.root.scale.setScalar(0.84);
          rightArm.root.position.set(
            lerp(0.35, is4x5 ? 1.85 : 1.55, flankP),
            lerp(-0.1, 0.55, flankP),
            lerp(0.1, -1.05, flankP)
          );
          rightArm.root.rotation.set(
            lerp(-0.35, -0.08, flankP),
            lerp(-0.8, -0.38, flankP),
            lerp(-104 * DEG, -88 * DEG, flankP)
          );
        }
      }
    } else if (time < 4.77) {
      // SHOT 3 (3.55s – 4.77s): White Studio Flash -> Vertical Whip-Up & 3D Horizontal Carousel
      if (time < 3.63) {
        backdropMode = 'white-flash';
      } else if (time < 3.92) {
        backdropMode = 'studio';
        const wp = easeOutExpo(invLerp(3.63, 3.88, time));
        const hero = this.arms[0];
        hero.root.visible = true;
        hero.root.position.set(0, lerp(-5.6, 0, wp), 0.35);
        hero.root.rotation.set(0.08, lerp(-0.85, -0.22, wp), -90 * DEG);

        this.camera.fov = 34;
        this.camera.position.set(0, 0.1, is4x5 ? 7.4 : 8.6);
        _lookAt.set(0, 0, 0);
        this.camera.updateProjectionMatrix();
        this.camera.lookAt(_lookAt);

        streakDy = layers.motionBlurWhips ? height * 0.055 * (1 - wp) : 0;
      } else {
        backdropMode = 'studio';
        const panP = clamp(invLerp(3.92, 4.77, time), 0, 1);
        const spacing = 4.2;
        const pos =
          panP < 0.72
            ? lerp(0, 4.15, easeInOutCubic(panP / 0.72))
            : lerp(4.15, 5.0, easeOutCubic((panP - 0.72) / 0.28));
        const speed =
          panP < 0.72
            ? Math.sin((panP / 0.72) * Math.PI)
            : (1 - (panP - 0.72) / 0.28) * 0.35;

        const camX = pos * spacing;
        this.camera.fov = 34;
        this.camera.position.set(camX, 0.12, is4x5 ? 7.2 : 8.4);
        _lookAt.set(camX, 0, 0);
        this.camera.updateProjectionMatrix();
        this.camera.lookAt(_lookAt);

        const order = [0, 2, 1, 5, 4, 3];
        for (let i = 0; i < order.length; i++) {
          const arm = this.arms[order[i]];
          arm.root.visible = true;
          arm.root.position.set(i * spacing, 0, Math.sin(i * 1.4) * 0.25);
          arm.root.rotation.set(
            0.06,
            -0.28 + (i - pos) * 0.32,
            (-90 + (i - pos) * 5) * DEG
          );
        }
        streakDx = layers.motionBlurWhips ? -width * 0.065 * speed : 0;
      }
    } else if (time < 5.85) {
      // SHOT 4 (4.77s – 5.85s): Rapid Beat-Locked 3D Diagonal Macro Colour-Swap Showcase
      backdropMode = 'studio';

      const swapPresets: { t0: number; preset: AorColourPreset }[] = [
        { t0: 4.77, preset: AOR_COLOUR_PRESETS[1] }, // Satin Black (Hammer)
        { t0: 4.98, preset: AOR_COLOUR_PRESETS[2] }, // Candy Red (Gloss)
        { t0: 5.19, preset: AOR_COLOUR_PRESETS[3] }, // Electric Cobalt (Gloss)
        { t0: 5.4, preset: AOR_COLOUR_PRESETS[4] },  // Safety Orange (Gloss)
        { t0: 5.62, preset: heroPreset },            // Active Hero Colour
      ];

      let activeIdx = 0;
      for (let i = 0; i < swapPresets.length; i++) {
        if (time >= swapPresets[i].t0) activeIdx = i;
      }
      const stop = swapPresets[activeIdx];
      const nextT = activeIdx < swapPresets.length - 1 ? swapPresets[activeIdx + 1].t0 : 5.85;
      const beatP = clamp((time - stop.t0) / Math.max(0.05, nextT - stop.t0), 0, 1);

      const hero = this.arms[0];
      const useHammer =
        stop.preset.id === heroPreset.id
          ? this.resolveHeroTextured(heroPreset, copy)
          : Boolean(stop.preset.texturedDefault);
      applyPowderCoatFinish(hero, this.shared, stop.preset.hex, useHammer);

      hero.root.visible = true;
      hero.root.position.set(0.18, 0.04, 0);

      // Sweeping 3D macro diagonal angle gliding right across the ABSOLUTE OFFROAD embossed badge & eyes!
      const overallP = clamp(invLerp(4.77, 5.85, time), 0, 1);
      const rollZ =
        activeIdx === swapPresets.length - 1
          ? lerp(-30 * DEG, -14 * DEG, easeInOutCubic(beatP))
          : -30 * DEG + overallP * 4 * DEG;
      hero.root.rotation.set(
        lerp(0.16, -0.06, overallP),
        lerp(-0.34, 0.28, overallP),
        rollZ
      );

      const macroZ = lerp(is4x5 ? 5.2 : 6.1, is4x5 ? 5.6 : 6.5, easeOutCubic(beatP));
      this.camera.fov = 32;
      this.camera.position.set(lerp(-0.25, 0.35, overallP), 0.14, macroZ);
      _lookAt.set(0.12, 0.05, 0);
      this.camera.updateProjectionMatrix();
      this.camera.lookAt(_lookAt);
    } else if (time < 7.57) {
      // SHOT 5 (5.85s – 7.57s): 5-Colour 3D Lineup Snap-Back & Cinematic Orbital Dolly
      backdropMode = 'studio';
      this.floorMesh.visible = layers.floorShadows && !this.softGl;
      this.floorMesh.position.y = -2.36;

      const holdP = clamp(invLerp(6.42, 7.57, time), 0, 1);
      const camZ = lerp(is4x5 ? 10.2 : 12.2, is4x5 ? 9.1 : 10.8, easeInCubic(holdP));
      const camOrbitX = Math.sin(holdP * Math.PI) * 0.72;
      this.camera.fov = 34;
      this.camera.position.set(camOrbitX, 0.14, camZ);
      _lookAt.set(0, -0.08, 0);
      this.camera.updateProjectionMatrix();
      this.camera.lookAt(_lookAt);

      const slots = [
        { armIdx: 4, x: -2.38, z: -0.65, scale: 0.88, yawDeg: 34, tiltDeg: -95, start: 5.85 },
        { armIdx: 1, x: -1.24, z: 0.15, scale: 0.94, yawDeg: 26, tiltDeg: -92.5, start: 5.93 },
        { armIdx: 0, x: 0, z: 0.9, scale: 1.0, yawDeg: -16, tiltDeg: -90, start: 6.02 },
        { armIdx: 2, x: 1.24, z: 0.15, scale: 0.94, yawDeg: -26, tiltDeg: -87.5, start: 6.12 },
        { armIdx: 3, x: 2.38, z: -0.65, scale: 0.88, yawDeg: -34, tiltDeg: -85, start: 6.21 },
      ];

      const xSpread = is4x5 ? 0.96 : 0.82;
      for (const s of slots) {
        const p = clamp((time - s.start) / 0.36, 0, 1);
        if (p <= 0) continue;
        const arm = this.arms[s.armIdx];
        arm.root.visible = true;
        arm.root.scale.setScalar(s.scale);

        const slideEase = easeOutBack(p, 1.08);
        const targetX = s.x * xSpread;
        const targetY = -2.35 + 2.34 * s.scale;
        const hopY = Math.sin(p * Math.PI) * 0.45;

        arm.root.position.set(lerp(targetX + 5.2, targetX, slideEase), targetY + hopY, s.z);
        arm.root.rotation.set(
          0.04,
          lerp(s.yawDeg * DEG - 1.35, s.yawDeg * DEG, easeOutCubic(p)),
          lerp((s.tiltDeg + 18) * DEG, s.tiltDeg * DEG, easeOutCubic(p))
        );
      }
      if (time < 6.42) {
        streakDx = layers.motionBlurWhips ? -width * 0.035 * (1 - invLerp(5.85, 6.42, time)) : 0;
      }
    } else if (time < 9.27) {
      // SHOT 6 (7.57s – 9.27s): Vibrant Colour-Matched Backdrop + Rising 3D Macro Sweep & Pull-Back
      backdropMode = 'vibrant';
      const p = clamp(invLerp(7.57, 9.27, time), 0, 1);
      vibrantPulse = Math.sin(p * Math.PI) * 0.25;

      const riseP = easeOutCubic(invLerp(7.57, 8.7, time));
      const pullP = easeInOutCubic(invLerp(8.58, 9.27, time));

      const hero = this.arms[0];
      hero.root.visible = true;
      hero.root.position.set(
        lerp(2.4, 0, riseP),
        lerp(-3.2, 0.04, riseP),
        0
      );
      // Hero sweeps in from dramatic 3/4 underside angle -> sleek crisp display poise
      hero.root.rotation.set(
        lerp(0.32, 0.08, riseP) + lerp(0, -0.04, pullP),
        lerp(-0.62, 0.24, riseP) + lerp(0, -0.36, pullP),
        lerp(-42 * DEG, -22 * DEG, riseP) + lerp(0, -4 * DEG, pullP)
      );

      this.camera.fov = 33;
      this.camera.position.set(
        lerp(0.4, 0, riseP),
        lerp(-0.35, 0.06, riseP),
        lerp(is4x5 ? 5.1 : 5.9, is4x5 ? 6.9 : 8.0, pullP)
      );
      _lookAt.set(0, 0, 0);
      this.camera.updateProjectionMatrix();
      this.camera.lookAt(_lookAt);
    } else {
      // SHOT 7 (9.27s – 11.00s): Pure Climax Snap-Back + 3D Glossy Liquid Paint Splash Burst
      // (ZERO text/logo outro overlay — 100% pure studio 3D product cinema!)
      backdropMode = 'vibrant';
      const splashP = clamp(invLerp(9.27, 11.0, time), 0, 1);
      const snapP = easeOutExpo(invLerp(9.27, 9.56, time));
      vibrantPulse = clamp(1 - invLerp(9.27, 9.48, time), 0, 1) * 0.85;

      const hero = this.arms[0];
      hero.root.visible = true;
      hero.root.position.set(0, Math.sin(splashP * Math.PI * 1.4) * 0.07, 0.15);
      hero.root.rotation.set(
        lerp(0.05, 0.16, splashP),
        lerp(-0.22, 0.34, easeOutCubic(splashP)),
        lerp(-26 * DEG, -20 * DEG, snapP) + Math.sin(splashP * Math.PI) * 0.04
      );

      this.camera.fov = 34;
      this.camera.position.set(
        Math.sin(splashP * Math.PI) * 0.35,
        0.08,
        lerp(is4x5 ? 6.4 : 7.5, is4x5 ? 8.3 : 9.7, snapP)
      );
      _lookAt.set(0, 0, 0);
      this.camera.updateProjectionMatrix();
      this.camera.lookAt(_lookAt);

      this.updateLiquidSplash3D(splashP, heroPreset, layers.pigmentSplashBurst);
    }

    // 1) Paint crisp commercial studio cyclorama OR vibrant colour-matched hero backdrop
    ctx.save();
    ctx.clearRect(0, 0, width, height);
    if (backdropMode === 'white-flash') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
      return;
    } else if (backdropMode === 'studio') {
      if (layers.studioSweep) {
        drawStudioSweepBackdrop(ctx, width, height, is4x5 ? 0.75 : 0.71);
      } else {
        ctx.fillStyle = '#E6E7EA';
        ctx.fillRect(0, 0, width, height);
      }
    } else {
      drawVibrantHeroBackdrop(ctx, width, height, heroPreset, vibrantPulse);
    }

    // 2) Render real Three.js WebGL 3D scene onto the transparent WebGL buffer
    this.renderer.render(this.scene, this.camera);

    // 3) Composite the crisp 3D WebGL render onto the 2D stage (with optional subtle directional motion streak on high-speed whips!)
    const webglCanvas = this.renderer.domElement;
    if (Math.hypot(streakDx, streakDy) > 2) {
      const taps = 5;
      for (let i = 0; i < taps; i++) {
        const frac = i / (taps - 1) - 0.5;
        ctx.globalAlpha = i === 2 ? 0.62 : 0.16;
        ctx.drawImage(webglCanvas, streakDx * frac, streakDy * frac, width, height);
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.drawImage(webglCanvas, 0, 0, width, height);
    }

    // Brief specular exposure flash right at the 9.27s splash impact
    if (backdropMode === 'vibrant' && vibrantPulse > 0.35 && time >= 9.27) {
      const flashA = clamp((vibrantPulse - 0.35) * 0.32, 0, 0.22);
      ctx.fillStyle = `rgba(255,255,255,${flashA.toFixed(3)})`;
      ctx.fillRect(0, 0, width, height);
    }

    // Subtle organic cinema film grain unifying the 3D render and backdrop
    if (layers.filmGrain) {
      drawSubtleStudioGrain(ctx, width, height, Math.floor(time * 30));
    }

    ctx.restore();
  }
}

// ── Studio Backdrop & Subtle Grain Helpers ───────────────────────────────────

function drawStudioSweepBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  horizonRatio = 0.71
): void {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#ECEDF0');
  grad.addColorStop(clamp(horizonRatio - 0.08, 0.2, 0.8), '#E3E4E8');
  grad.addColorStop(clamp(horizonRatio + 0.02, 0.3, 0.85), '#D9DBDF');
  grad.addColorStop(1, '#EDEEF1');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const softbox = ctx.createRadialGradient(
    w * 0.5,
    h * 0.32,
    w * 0.05,
    w * 0.5,
    h * 0.4,
    w * 0.88
  );
  softbox.addColorStop(0, 'rgba(255,255,255,0.65)');
  softbox.addColorStop(0.65, 'rgba(255,255,255,0.08)');
  softbox.addColorStop(1, 'rgba(175,180,190,0.18)');
  ctx.fillStyle = softbox;
  ctx.fillRect(0, 0, w, h);
}

function drawVibrantHeroBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  preset: AorColourPreset,
  energyPulse: number
): void {
  const baseHex = preset.backdropHex;
  const centerGlow = shiftLightnessHex(baseHex, 0.16, 0.06);
  const outerDeep = shiftLightnessHex(baseHex, -0.15, 0.05);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, w, h);

  const rad = ctx.createRadialGradient(
    w * 0.5,
    h * 0.48,
    w * 0.04,
    w * 0.5,
    h * 0.48,
    Math.max(w, h) * (0.66 + energyPulse * 0.14)
  );
  rad.addColorStop(0, centerGlow);
  rad.addColorStop(0.52, baseHex);
  rad.addColorStop(1, outerDeep);
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);

  const bloom = ctx.createRadialGradient(w * 0.5, h * 0.48, 0, w * 0.5, h * 0.48, w * 0.52);
  bloom.addColorStop(0, `rgba(255,255,255,${(0.24 + energyPulse * 0.22).toFixed(3)})`);
  bloom.addColorStop(0.55, `rgba(255,255,255,${(0.06 + energyPulse * 0.05).toFixed(3)})`);
  bloom.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, w, h);
}

let grainCanvas: HTMLCanvasElement | null = null;
function drawSubtleStudioGrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  seed: number
): void {
  if (typeof document === 'undefined') return;
  if (!grainCanvas) {
    grainCanvas = document.createElement('canvas');
    grainCanvas.width = 128;
    grainCanvas.height = 128;
    const gctx = grainCanvas.getContext('2d');
    if (gctx) {
      const id = gctx.createImageData(128, 128);
      for (let i = 0; i < id.data.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        id.data[i] = v;
        id.data[i + 1] = v;
        id.data[i + 2] = v;
        id.data[i + 3] = 9;
      }
      gctx.putImageData(id, 0, 0);
    }
  }
  ctx.save();
  const ox = ((seed * 37) % 128) - 128;
  const oy = ((seed * 53) % 128) - 128;
  const pat = ctx.createPattern(grainCanvas, 'repeat');
  if (pat) {
    ctx.translate(ox, oy);
    ctx.fillStyle = pat;
    ctx.fillRect(-ox, -oy, width + 128, height + 128);
  }
  ctx.restore();
}

// ── Singleton Export Entry Point ─────────────────────────────────────────────

let singletonEngine: AorRadiusArmsWebGLEngine | null = null;

function getEngine(): AorRadiusArmsWebGLEngine {
  if (!singletonEngine) {
    singletonEngine = new AorRadiusArmsWebGLEngine();
  }
  return singletonEngine;
}

export function renderAorRadiusArmsFrame(
  ctx: CanvasRenderingContext2D,
  t: number,
  width: number,
  height: number,
  layersInput?: Partial<AorRadiusArmsLayerFlags>,
  copyInput?: Partial<AorRadiusArmsCustomCopy>
): void {
  // Keep _colorScratch referenced for future lighting tints without lint warnings
  void _colorScratch;
  getEngine().renderTo2DCanvas(ctx, t, width, height, layersInput, copyInput);
}
