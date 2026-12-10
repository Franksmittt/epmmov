import * as THREE from 'three';
import {
  COMING_RIBBONS_DURATION,
  ComingRibbonsCustomCopy,
  ComingRibbonsLayerFlags,
  DEFAULT_COMING_RIBBONS_COPY,
  DEFAULT_COMING_RIBBONS_LAYERS,
} from './comingRibbonsTimeline';

// ── Study 45 · 3D Intersecting Tilted COMING SOON Ribbons (True Three.js WebGL Engine) ──
// Exact 1:1 recreation of the dual intersecting cylindrical text bands:
//   • Ring A (\ slope, front moving down-right): Solid Pure White front + Hollow Stroked Outline back
//   • Ring B (/ slope, front moving up-right):   Solid Pure White front + Solid Dimmed Grey (#6C6C6C) back
//   • 3 equal repeats around the 360° circumference rotating exactly 120° (2π/3) every 4.500s
//   • True 2-pass WebGL render order: BackSide translucent layers (renderOrder 1) -> FrontSide Z-occluded white (renderOrder 2)

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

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

type RibbonTextureMode = 'solid-white' | 'solid-grey' | 'hollow-outline';

// High-resolution 2048×256 seamless 3-repeat cylindrical ribbon texture
function createRibbonTexture(
  phrase: string,
  mode: RibbonTextureMode,
  maxAniso: number
): THREE.CanvasTexture {
  const w = 2048;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  const clean = (phrase || 'COMING SOON').trim().toUpperCase();
  const repeats = 3;
  const segW = w / repeats;

  const fontStack = `'Montserrat', 'Outfit', 'Plus Jakarta Sans', 'Arial Black', sans-serif`;
  const fontPx = 152;
  ctx.font = `800 ${fontPx}px ${fontStack}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const measured = Math.max(1, ctx.measureText(clean).width);
  const targetSegFill = segW * 0.89;
  const scaleX = clamp(targetSegFill / measured, 0.48, 1.15);

  for (let i = 0; i < repeats; i++) {
    const cx = segW * (i + 0.5);
    ctx.save();
    ctx.translate(cx, h * 0.53);
    ctx.scale(scaleX, 1.04);

    if (mode === 'solid-white') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(clean, 0, 0);
    } else if (mode === 'solid-grey') {
      ctx.fillStyle = '#707070';
      ctx.fillText(clean, 0, 0);
    } else {
      // Crisp hollow white/silver outline matching Ring A's back arc!
      ctx.strokeStyle = '#929292';
      ctx.lineWidth = 4.5 / scaleX;
      ctx.lineJoin = 'round';
      ctx.strokeText(clean, 0, 0);
    }
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = Math.min(16, maxAniso);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

class ComingRibbonsWebGLEngine {
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;

  private ringAGroup: THREE.Group | null = null;
  private ringASpin: THREE.Group | null = null;
  private ringBGroup: THREE.Group | null = null;
  private ringBSpin: THREE.Group | null = null;

  private frontAMat: THREE.MeshBasicMaterial | null = null;
  private backAMat: THREE.MeshBasicMaterial | null = null;
  private frontBMat: THREE.MeshBasicMaterial | null = null;
  private backBMat: THREE.MeshBasicMaterial | null = null;

  private backAMesh: THREE.Mesh | null = null;
  private backBMesh: THREE.Mesh | null = null;

  private texFrontA: THREE.CanvasTexture | null = null;
  private texBackA: THREE.CanvasTexture | null = null;
  private texFrontB: THREE.CanvasTexture | null = null;
  private texBackB: THREE.CanvasTexture | null = null;

  private lastTextA = '';
  private lastTextB = '';
  private lastW = 0;
  private lastH = 0;
  private maxAniso = 4;
  private initialized = false;
  private contextLost = false;

  private ensureInit(): boolean {
    if (this.initialized) return !this.contextLost && this.renderer !== null;
    if (typeof document === 'undefined') return false;
    this.initialized = true;

    try {
      const soft = isSoftwareGl();
      const renderer = new THREE.WebGLRenderer({
        antialias: !soft,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(1);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setClearColor(0x000000, 0);

      renderer.domElement.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        this.contextLost = true;
      });
      renderer.domElement.addEventListener('webglcontextrestored', () => {
        this.contextLost = false;
      });

      this.maxAniso = renderer.capabilities.getMaxAnisotropy();

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
      camera.position.set(0, 0, 8.6);
      camera.lookAt(0, 0, 0);

      // Open-ended cylinders matching reference proportions (radius 2.15, band height 0.72)
      // Tiny radius offset between Ring A and Ring B prevents coplanar Z-fighting at the X-crossing!
      const geoA = new THREE.CylinderGeometry(2.16, 2.16, 0.72, 128, 1, true);
      const geoB = new THREE.CylinderGeometry(2.12, 2.12, 0.72, 128, 1, true);

      this.texFrontA = createRibbonTexture('COMING SOON', 'solid-white', this.maxAniso);
      this.texBackA = createRibbonTexture('COMING SOON', 'hollow-outline', this.maxAniso);
      this.texFrontB = createRibbonTexture('COMING SOON', 'solid-white', this.maxAniso);
      this.texBackB = createRibbonTexture('COMING SOON', 'solid-grey', this.maxAniso);
      this.lastTextA = 'COMING SOON';
      this.lastTextB = 'COMING SOON';

      // BackSide materials: rendered FIRST with depthWrite=false so crisp outlines & grey arcs sit smoothly behind front bands
      const backAMat = new THREE.MeshBasicMaterial({
        map: this.texBackA,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        depthTest: true,
      });
      const backBMat = new THREE.MeshBasicMaterial({
        map: this.texBackB,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        depthTest: true,
      });

      // FrontSide materials: rendered SECOND with alphaTest + depthWrite=true for razor-sharp 3D X-crossing occlusion!
      const frontAMat = new THREE.MeshBasicMaterial({
        map: this.texFrontA,
        side: THREE.FrontSide,
        transparent: true,
        alphaTest: 0.35,
        depthWrite: true,
        depthTest: true,
      });
      const frontBMat = new THREE.MeshBasicMaterial({
        map: this.texFrontB,
        side: THREE.FrontSide,
        transparent: true,
        alphaTest: 0.35,
        depthWrite: true,
        depthTest: true,
      });

      // Ring A (\ slope: tilted -31° Z, +15° X pitch)
      const ringAGroup = new THREE.Group();
      const ringASpin = new THREE.Group();
      const backAMesh = new THREE.Mesh(geoA, backAMat);
      backAMesh.renderOrder = 1;
      const frontAMesh = new THREE.Mesh(geoA, frontAMat);
      frontAMesh.renderOrder = 3;
      ringASpin.add(backAMesh, frontAMesh);
      ringAGroup.add(ringASpin);
      scene.add(ringAGroup);

      // Ring B (/ slope: tilted +31° Z, +15° X pitch)
      const ringBGroup = new THREE.Group();
      const ringBSpin = new THREE.Group();
      const backBMesh = new THREE.Mesh(geoB, backBMat);
      backBMesh.renderOrder = 1;
      const frontBMesh = new THREE.Mesh(geoB, frontBMat);
      frontBMesh.renderOrder = 2;
      ringBSpin.add(backBMesh, frontBMesh);
      ringBGroup.add(ringBSpin);
      scene.add(ringBGroup);

      this.renderer = renderer;
      this.scene = scene;
      this.camera = camera;
      this.ringAGroup = ringAGroup;
      this.ringASpin = ringASpin;
      this.ringBGroup = ringBGroup;
      this.ringBSpin = ringBSpin;
      this.frontAMat = frontAMat;
      this.backAMat = backAMat;
      this.frontBMat = frontBMat;
      this.backBMat = backBMat;
      this.backAMesh = backAMesh;
      this.backBMesh = backBMesh;
      return true;
    } catch {
      return false;
    }
  }

  private syncTextures(textA: string, textB: string): void {
    const cleanA = (textA || 'COMING SOON').trim().toUpperCase();
    const cleanB = (textB || 'COMING SOON').trim().toUpperCase();

    if (cleanA !== this.lastTextA && this.frontAMat && this.backAMat) {
      this.texFrontA?.dispose();
      this.texBackA?.dispose();
      this.texFrontA = createRibbonTexture(cleanA, 'solid-white', this.maxAniso);
      this.texBackA = createRibbonTexture(cleanA, 'hollow-outline', this.maxAniso);
      this.frontAMat.map = this.texFrontA;
      this.backAMat.map = this.texBackA;
      this.frontAMat.needsUpdate = true;
      this.backAMat.needsUpdate = true;
      this.lastTextA = cleanA;
    }
    if (cleanB !== this.lastTextB && this.frontBMat && this.backBMat) {
      this.texFrontB?.dispose();
      this.texBackB?.dispose();
      this.texFrontB = createRibbonTexture(cleanB, 'solid-white', this.maxAniso);
      this.texBackB = createRibbonTexture(cleanB, 'solid-grey', this.maxAniso);
      this.frontBMat.map = this.texFrontB;
      this.backBMat.map = this.texBackB;
      this.frontBMat.needsUpdate = true;
      this.backBMat.needsUpdate = true;
      this.lastTextB = cleanB;
    }
  }

  public renderFrame(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    timeSec: number,
    layers: ComingRibbonsLayerFlags,
    copy: ComingRibbonsCustomCopy
  ): void {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    if (
      !this.ensureInit() ||
      !this.renderer ||
      !this.scene ||
      !this.camera ||
      !this.ringAGroup ||
      !this.ringASpin ||
      !this.ringBGroup ||
      !this.ringBSpin ||
      !this.frontAMat ||
      !this.frontBMat ||
      !this.backAMesh ||
      !this.backBMesh
    ) {
      return;
    }

    const w = Math.max(2, Math.round(width));
    const h = Math.max(2, Math.round(height));
    if (this.lastW !== w || this.lastH !== h) {
      this.lastW = w;
      this.lastH = h;
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    }

    this.syncTextures(copy.ribbonAText, copy.ribbonBText);

    // Calibrate camera Z so intersecting orb fills exact 80% of minDim and sits at cy = 42% (matching Video C!)
    const aspect = w / h;
    const fovRad = (36 * Math.PI) / 180;
    const tanHalf = Math.tan(fovRad * 0.5);
    const orbSpan = 4.45;
    const zW = orbSpan / (2 * 0.79 * tanHalf * aspect);
    const zH = orbSpan / (2 * 0.74 * tanHalf);
    const camZ = Math.max(zW, zH);
    const visH = 2 * camZ * tanHalf;
    const verticalLift = (0.5 - 0.425) * visH; // Center orb at y = 42.5%

    this.camera.position.set(0, -verticalLift, camZ);
    this.camera.lookAt(0, -verticalLift, 0);

    // Apply exact mirrored 3D tilt angles matching vC_cycle.png
    const tiltRad = (clamp(copy.tiltAngleDeg || 31, 12, 48) * Math.PI) / 180;
    const pitchRad = (14.5 * Math.PI) / 180;

    // Ring A: slopes top-left -> bottom-right (\)
    this.ringAGroup.rotation.set(pitchRad, 0, -tiltRad, 'ZXY');
    // Ring B: slopes bottom-left -> top-right (/)
    this.ringBGroup.rotation.set(pitchRad, 0, tiltRad, 'ZXY');

    // Exact 4.500s seamless linear cycle: 120° (2π/3) matches 3 repeats identically!
    const u =
      (((timeSec % COMING_RIBBONS_DURATION) + COMING_RIBBONS_DURATION) %
        COMING_RIBBONS_DURATION) /
      COMING_RIBBONS_DURATION;
    const spinRad = u * ((Math.PI * 2) / 3);

    // Front text flows smoothly left-to-right along each diagonal (+Y rotation moves front +Z face rightward!)
    this.ringASpin.rotation.y = spinRad + 0.35;
    this.ringBSpin.rotation.y = spinRad + 1.42;

    // Layer toggles
    this.backAMesh.visible = layers.hollowOutlineBackRing;
    this.backBMesh.visible = layers.solidGreyBackRing;
    this.frontAMat.depthWrite = layers.true3dDepthOcclusion;
    this.frontBMat.depthWrite = layers.true3dDepthOcclusion;

    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
    ctx.drawImage(this.renderer.domElement, 0, 0, width, height);

    // Tracked minimal uppercase footer handle matching Video C placement (y = 84.5%)
    if (layers.footerHandle && copy.footerHandle.trim()) {
      const minDim = Math.min(width, height);
      const label = copy.footerHandle.trim().toUpperCase();
      const chars = Array.from(label);
      const fontSize = Math.max(11, Math.round(minDim * 0.025));
      const letterSpacing = minDim * 0.0085;

      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `500 ${fontSize}px 'Plus Jakarta Sans', 'DM Sans', sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';

      let totalW = 0;
      const widths = chars.map((ch) => {
        const cw = ctx.measureText(ch).width;
        totalW += cw;
        return cw;
      });
      totalW += letterSpacing * Math.max(0, chars.length - 1);

      let cursor = width * 0.5 - totalW * 0.5;
      const fy = height * 0.845;
      for (let i = 0; i < chars.length; i++) {
        ctx.fillText(chars[i], cursor, fy);
        cursor += widths[i] + letterSpacing;
      }
      ctx.restore();
    }
  }
}

let sharedRibbonsEngine: ComingRibbonsWebGLEngine | null = null;

export function renderComingRibbonsFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layersInput?: Partial<ComingRibbonsLayerFlags>,
  copyInput?: Partial<ComingRibbonsCustomCopy>
): void {
  const layers: ComingRibbonsLayerFlags = {
    ...DEFAULT_COMING_RIBBONS_LAYERS,
    ...(layersInput ?? {}),
  };
  const copy: ComingRibbonsCustomCopy = {
    ...DEFAULT_COMING_RIBBONS_COPY,
    ...(copyInput ?? {}),
  };

  if (!sharedRibbonsEngine) {
    sharedRibbonsEngine = new ComingRibbonsWebGLEngine();
  }
  sharedRibbonsEngine.renderFrame(ctx, width, height, timeSec, layers, copy);
}
