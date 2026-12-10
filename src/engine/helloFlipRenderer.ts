import * as THREE from 'three';
import {
  DEFAULT_HELLO_FLIP_COPY,
  DEFAULT_HELLO_FLIP_LAYERS,
  HELLO_FLIP_CYCLE_SEC,
  HelloFlipCustomCopy,
  HelloFlipLayerFlags,
} from './helloFlipTimeline';

// ── Study 43 · 3D Flipping HELLO Stacked Prisms (True Three.js WebGL Engine) ──
// Exact 1:1 recreation of the 3 stacked alternating Black / White / Black square-section prisms:
//   • Exact stack bounding ratio: W=3.40, H=1.00, D=0.96, spacing=1.14 (matches measured 72%×39.5%)
//   • Crisp 1px wireframe edges on all 3 prisms so black bars pop cleanly against #000000 void
//   • Exact 3.00s periodic integrated velocity curve: slow cruise → 12× S-curve surge @ 1.23s → settle
//   • Staggered wave phase across Bottom → Middle → Top bars

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp((x - e0) / Math.max(1e-6, e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

// Smooth C2-continuous S-curve (quintic smootherstep) for the 0.53s–1.93s speed-ramp burst
function smootherstep(e0: number, e1: number, x: number): number {
  const t = clamp((x - e0) / Math.max(1e-6, e1 - e0), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

// Software-WebGL probe
let cachedSoftGl: boolean | null = null;
function isSoftwareGl(): boolean {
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

// Exact periodic angle curve matching the measured frame-delta surge peaking at t = 1.23s (u = 0.41)
// Returns radians (rotates +360° per 3.00s cycle seamlessly so u=0 and u=1 match identically!)
function evalFlipAngleRad(timeSec: number, speedRampEnabled: boolean): number {
  const cycles = Math.floor(timeSec / HELLO_FLIP_CYCLE_SEC);
  const u = ((timeSec % HELLO_FLIP_CYCLE_SEC) + HELLO_FLIP_CYCLE_SEC) % HELLO_FLIP_CYCLE_SEC / HELLO_FLIP_CYCLE_SEC;

  if (!speedRampEnabled) {
    return (cycles + u) * Math.PI * 2;
  }

  // Slow steady baseline drift (24% of rotation) + steep speed-ramp burst (76% of rotation)
  // Burst ramps from u = 0.14 (0.42s) to u = 0.68 (2.04s), peaking in velocity right at u = 0.41 (1.23s)!
  const burst = smootherstep(0.14, 0.68, u);
  // Subtle secondary sharpening around peak for authentic kinetic whip snap
  const sharpBurst = burst * 0.55 + smoothstep(0.22, 0.60, u) * 0.45;
  const totalTurns = cycles + 0.22 * u + 0.78 * sharpBurst;
  return totalTurns * Math.PI * 2;
}

// Build ultra-crisp 1024×304 geometric display texture for a single prism face
function createPrismFaceTexture(
  word: string,
  invertedWhiteBg: boolean,
  maxAnisotropy: number,
  upsideDown = false
): THREE.CanvasTexture {
  const w = 1024;
  const h = 304;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = invertedWhiteBg ? '#FFFFFF' : '#000000';
  ctx.fillRect(0, 0, w, h);

  const label = (word || 'HELLO').trim().toUpperCase();
  ctx.save();
  if (upsideDown) {
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(Math.PI);
    ctx.translate(-w * 0.5, -h * 0.5);
  }

  ctx.fillStyle = invertedWhiteBg ? '#000000' : '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Heavy geometric grotesque filling ~91% width × ~84% height (matching reference HELLO proportions)
  const baseFontPx = 262;
  const fontStack = `'Montserrat', 'Outfit', 'Plus Jakarta Sans', 'Arial Black', sans-serif`;
  ctx.font = `900 ${baseFontPx}px ${fontStack}`;

  const measured = Math.max(1, ctx.measureText(label).width);
  const targetW = w * 0.905;
  const scaleX = clamp(targetW / measured, 0.42, 1.32);

  ctx.translate(w * 0.5, h * 0.525);
  ctx.scale(scaleX, 1.03);
  ctx.fillText(label, 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(16, maxAnisotropy);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

interface PrismBarRig {
  group: THREE.Group;
  mesh: THREE.Mesh;
  edges: THREE.LineSegments;
  edgeMat: THREE.LineBasicMaterial;
  faceMats: THREE.MeshBasicMaterial[];
  texNormal: THREE.CanvasTexture;
  texFlipped: THREE.CanvasTexture;
  currentWord: string;
  currentInverted: boolean;
}

class HelloFlipWebGLEngine {
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private bars: PrismBarRig[] = [];
  private lastW = 0;
  private lastH = 0;
  private lastFov = 36;
  private initialized = false;
  private contextLost = false;
  private maxAniso = 4;

  private ensureInit(): boolean {
    if (this.initialized) return !this.contextLost && this.renderer !== null;
    if (typeof document === 'undefined') return false;
    this.initialized = true;

    try {
      const soft = isSoftwareGl();
      const renderer = new THREE.WebGLRenderer({
        antialias: !soft,
        alpha: false,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(1);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setClearColor(0x000000, 1);

      renderer.domElement.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        this.contextLost = true;
      });
      renderer.domElement.addEventListener('webglcontextrestored', () => {
        this.contextLost = false;
      });

      this.maxAniso = renderer.capabilities.getMaxAnisotropy();

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x000000);

      const camera = new THREE.PerspectiveCamera(36, 9 / 16, 0.1, 60);
      camera.position.set(0, 0, 8.6);
      camera.lookAt(0, 0, 0);

      // Exact measured stack proportions: W=3.40, H=1.00, D=0.96, Y spacing=1.15
      const barGeo = new THREE.BoxGeometry(3.4, 1.0, 0.96);
      const edgesGeo = new THREE.EdgesGeometry(barGeo, 15);
      const yOffsets = [1.145, 0.0, -1.145];

      for (let i = 0; i < 3; i++) {
        const inverted = i === 1;
        const texNormal = createPrismFaceTexture('HELLO', inverted, this.maxAniso, false);
        const texFlipped = createPrismFaceTexture('HELLO', inverted, this.maxAniso, true);
        const sideCol = inverted ? 0xffffff : 0x000000;

        // BoxGeometry material order: [+X, -X, +Y (top), -Y (bottom), +Z (front), -Z (back)]
        // When rolling forward (+rotX), +Y (top) rolls down to +Z (front), then -Y (bottom), then -Z (back).
        // Orient -Z (back) upside-down so when it rolls over the top to front, it reads right-side-up!
        const mats: THREE.MeshBasicMaterial[] = [
          new THREE.MeshBasicMaterial({ color: sideCol }),
          new THREE.MeshBasicMaterial({ color: sideCol }),
          new THREE.MeshBasicMaterial({ map: texNormal }),
          new THREE.MeshBasicMaterial({ map: texNormal }),
          new THREE.MeshBasicMaterial({ map: texNormal }),
          new THREE.MeshBasicMaterial({ map: texFlipped }),
        ];

        const group = new THREE.Group();
        group.position.set(0, yOffsets[i], 0);

        const mesh = new THREE.Mesh(barGeo, mats);
        group.add(mesh);

        const edgeMat = new THREE.LineBasicMaterial({
          color: inverted ? 0x1e1e1e : 0x525252,
          transparent: true,
          opacity: inverted ? 0.55 : 0.72,
        });
        const edges = new THREE.LineSegments(edgesGeo, edgeMat);
        // Push wireframe 0.4% outward to avoid any coplanar Z-fighting
        edges.scale.set(1.002, 1.004, 1.004);
        group.add(edges);

        scene.add(group);
        this.bars.push({
          group,
          mesh,
          edges,
          edgeMat,
          faceMats: mats,
          texNormal,
          texFlipped,
          currentWord: 'HELLO',
          currentInverted: inverted,
        });
      }

      this.renderer = renderer;
      this.scene = scene;
      this.camera = camera;
      return true;
    } catch {
      return false;
    }
  }

  private syncBarAppearance(index: number, word: string, inverted: boolean, showEdges: boolean): void {
    const bar = this.bars[index];
    if (!bar) return;
    bar.edges.visible = showEdges;

    const cleanWord = (word || 'HELLO').trim().toUpperCase();
    if (bar.currentWord !== cleanWord || bar.currentInverted !== inverted) {
      bar.texNormal.dispose();
      bar.texFlipped.dispose();
      bar.texNormal = createPrismFaceTexture(cleanWord, inverted, this.maxAniso, false);
      bar.texFlipped = createPrismFaceTexture(cleanWord, inverted, this.maxAniso, true);
      const sideCol = inverted ? 0xffffff : 0x000000;

      bar.faceMats[0].color.setHex(sideCol);
      bar.faceMats[1].color.setHex(sideCol);
      bar.faceMats[2].map = bar.texNormal;
      bar.faceMats[3].map = bar.texNormal;
      bar.faceMats[4].map = bar.texNormal;
      bar.faceMats[5].map = bar.texFlipped;
      for (let m = 2; m <= 5; m++) bar.faceMats[m].needsUpdate = true;

      bar.edgeMat.color.setHex(inverted ? 0x1e1e1e : 0x525252);
      bar.edgeMat.opacity = inverted ? 0.55 : 0.72;
      bar.currentWord = cleanWord;
      bar.currentInverted = inverted;
    }
  }

  public renderFrame(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    timeSec: number,
    layers: HelloFlipLayerFlags,
    copy: HelloFlipCustomCopy
  ): void {
    if (!this.ensureInit() || !this.renderer || !this.scene || !this.camera) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);
      return;
    }

    const w = Math.max(2, Math.round(width));
    const h = Math.max(2, Math.round(height));
    const fov = clamp(copy.perspectiveFov || 36, 24, 58);

    if (this.lastW !== w || this.lastH !== h || Math.abs(this.lastFov - fov) > 0.05) {
      this.lastW = w;
      this.lastH = h;
      this.lastFov = fov;
      this.renderer.setSize(w, h, false);
      this.camera.fov = fov;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    }

    // Calibrate camera Z so stack occupies exact 72% width on 9:16 (and fits comfortably on 1:1 / 16:9!)
    const aspect = w / h;
    const fovRad = (fov * Math.PI) / 180;
    const tanHalf = Math.tan(fovRad * 0.5);
    const targetHalfW = 3.4 / (2 * 0.715); // 71.5% horizontal fill on portrait
    const zForWidth = targetHalfW / (tanHalf * aspect);
    const targetHalfH = 3.65 / (2 * 0.68); // Prevent vertical clipping on 16:9 / 1:1
    const zForHeight = targetHalfH / tanHalf;
    this.camera.position.set(0, 0, Math.max(zForWidth, zForHeight));
    this.camera.lookAt(0, 0, 0);

    const words = [copy.topWord, copy.middleWord, copy.bottomWord];
    // Forensic stagger: Bottom leads slightly (+0.075s), Middle at 0, Top lags slightly (-0.075s)
    const phaseOffsets = layers.phaseCascade ? [-0.085, 0.0, 0.085] : [0, 0, 0];

    for (let i = 0; i < 3; i++) {
      const inverted = layers.alternatingPolarity ? i === 1 : false;
      this.syncBarAppearance(i, words[i], inverted, layers.wireframeEdges);

      const angle = evalFlipAngleRad(timeSec + phaseOffsets[i], layers.speedRampBurst);
      // Roll forward (top face rolls down toward viewer, exact match to vA_cycle.png!)
      this.bars[i].group.rotation.x = angle;
    }

    this.renderer.render(this.scene, this.camera);
    ctx.drawImage(this.renderer.domElement, 0, 0, width, height);
  }
}

let sharedHelloEngine: HelloFlipWebGLEngine | null = null;

export function renderHelloFlipFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layersInput?: Partial<HelloFlipLayerFlags>,
  copyInput?: Partial<HelloFlipCustomCopy>
): void {
  const layers: HelloFlipLayerFlags = {
    ...DEFAULT_HELLO_FLIP_LAYERS,
    ...(layersInput ?? {}),
  };
  const copy: HelloFlipCustomCopy = {
    ...DEFAULT_HELLO_FLIP_COPY,
    ...(copyInput ?? {}),
  };

  if (!sharedHelloEngine) {
    sharedHelloEngine = new HelloFlipWebGLEngine();
  }
  sharedHelloEngine.renderFrame(ctx, width, height, timeSec, layers, copy);
}
