import * as THREE from 'three';
import {
  DEFAULT_MAXXIS_RIBBON_COPY,
  DEFAULT_MAXXIS_RIBBON_LAYERS,
  MAXXIS_RIBBON_DURATION,
  MaxxisRibbonCustomCopy,
  MaxxisRibbonLayerFlags,
} from './maxxisRibbonTimeline';

// ── Study 46 · MAXXIS RAZR AT811 · 3D Through-Tyre Interlocked Ribbon (Three.js WebGL) ──
// Single continuous 3D tilted text cylinder linked through the transparent center bore
// of the Maxxis RAZR AT811 tyre (Hopf-link geometry):
//   1. Studio backdrop (#050507 subtle radial depth)
//   2. WebGL BackSide pass (hollow white outline or muted grey) — occluded by tyre rubber,
//      clearly visible curving right through the empty center opening and outside the left tread
//   3. Transparent Maxxis RAZR AT811 tyre cutout + live tread-clipped ribbon contact shadow
//   4. WebGL FrontSide pass (razor-crisp solid pure white MAXXIS RAZR AT811) sweeping across
//      the front tread blocks and seamlessly entering the center bore

const TYRE_CUTOUT_URL = '/assets/maxxis-razr-at811-cutout.png';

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

type BackTextureMode = 'hollow-outline' | 'solid-grey';

// High-resolution 2048×320 seamless single-wrap cylindrical text ribbon texture
// (1 monumental wrap around 360° keeps all-caps "MAXXIS RAZR AT811" huge, wide, and
// un-squished; rotating 360° = 2π per 6.00s creates a 100% seamless linear loop)
function createSingleRibbonTexture(
  phrase: string,
  mode: 'solid-white' | BackTextureMode,
  maxAniso: number
): THREE.CanvasTexture {
  const w = 2048;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  const clean = (phrase || 'MAXXIS RAZR AT811').trim().toUpperCase();
  // Short phrases (<= 9 chars) repeat 2× so there's never an empty gap; longer phrases wrap 1× at monumental scale
  const repeats = clean.length <= 9 ? 2 : 1;
  const segW = w / repeats;

  const fontStack = `'Montserrat', 'Outfit', 'Plus Jakarta Sans', 'Arial Black', sans-serif`;
  const fontPx = 228;
  ctx.font = `900 ${fontPx}px ${fontStack}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const measured = Math.max(1, ctx.measureText(clean).width);
  const targetSegFill = segW * 0.90;
  const scaleX = clamp(targetSegFill / measured, 0.42, 1.18);

  for (let i = 0; i < repeats; i++) {
    const cx = segW * (i + 0.5);
    ctx.save();
    ctx.translate(cx, h * 0.53);
    ctx.scale(scaleX, 1.10);

    if (mode === 'solid-white') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(clean, 0, 0);
    } else if (mode === 'solid-grey') {
      ctx.fillStyle = '#6E727A';
      ctx.fillText(clean, 0, 0);
    } else {
      // Crisp hollow silver-white stroke matching Study 45 Ring A's back arc
      ctx.strokeStyle = '#A8ADB6';
      ctx.lineWidth = 6.2 / scaleX;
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

class MaxxisRibbonWebGLEngine {
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;

  private ringGroup: THREE.Group | null = null;
  private ringSpin: THREE.Group | null = null;

  private frontMat: THREE.MeshBasicMaterial | null = null;
  private backMat: THREE.MeshBasicMaterial | null = null;
  private frontMesh: THREE.Mesh | null = null;
  private backMesh: THREE.Mesh | null = null;

  private texFront: THREE.CanvasTexture | null = null;
  private texBackOutline: THREE.CanvasTexture | null = null;
  private texBackGrey: THREE.CanvasTexture | null = null;

  private tyreImg: HTMLImageElement | null = null;
  private tyreReady = false;

  // Offscreen scratch canvases for crisp tread-clipped contact shadow & separate passes
  private tyreScratch: HTMLCanvasElement | null = null;
  private tyreScratchCtx: CanvasRenderingContext2D | null = null;

  private lastText = '';
  private lastW = 0;
  private lastH = 0;
  private maxAniso = 4;
  private initialized = false;
  private contextLost = false;

  private ensureTyreLoaded(): void {
    if (this.tyreImg || typeof Image === 'undefined') return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      this.tyreReady = true;
    };
    img.src = TYRE_CUTOUT_URL;
    this.tyreImg = img;
  }

  private ensureInit(): boolean {
    this.ensureTyreLoaded();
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
      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
      camera.position.set(0, 0, 9.0);
      camera.lookAt(0, 0, 0);

      // Single open-ended cylinder proportioned with monumental bold band height (0.78)
      // wrapping around the left knobby tread & threading cleanly through the center bore
      const geo = new THREE.CylinderGeometry(1.18, 1.18, 0.78, 144, 1, true);

      const initialText = DEFAULT_MAXXIS_RIBBON_COPY.ribbonText;
      this.texFront = createSingleRibbonTexture(initialText, 'solid-white', this.maxAniso);
      this.texBackOutline = createSingleRibbonTexture(initialText, 'hollow-outline', this.maxAniso);
      this.texBackGrey = createSingleRibbonTexture(initialText, 'solid-grey', this.maxAniso);
      this.lastText = initialText;

      const backMat = new THREE.MeshBasicMaterial({
        map: this.texBackOutline,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        depthTest: true,
      });

      const frontMat = new THREE.MeshBasicMaterial({
        map: this.texFront,
        side: THREE.FrontSide,
        transparent: true,
        depthWrite: true,
        depthTest: true,
      });

      const ringGroup = new THREE.Group();
      const ringSpin = new THREE.Group();
      const backMesh = new THREE.Mesh(geo, backMat);
      const frontMesh = new THREE.Mesh(geo, frontMat);
      ringSpin.add(backMesh, frontMesh);
      ringGroup.add(ringSpin);
      scene.add(ringGroup);

      this.renderer = renderer;
      this.scene = scene;
      this.camera = camera;
      this.ringGroup = ringGroup;
      this.ringSpin = ringSpin;
      this.frontMat = frontMat;
      this.backMat = backMat;
      this.frontMesh = frontMesh;
      this.backMesh = backMesh;
      return true;
    } catch {
      return false;
    }
  }

  private syncTextures(text: string): void {
    const clean = (text || 'MAXXIS RAZR AT811').trim().toUpperCase();
    if (clean !== this.lastText && this.frontMat && this.backMat) {
      this.texFront?.dispose();
      this.texBackOutline?.dispose();
      this.texBackGrey?.dispose();
      this.texFront = createSingleRibbonTexture(clean, 'solid-white', this.maxAniso);
      this.texBackOutline = createSingleRibbonTexture(clean, 'hollow-outline', this.maxAniso);
      this.texBackGrey = createSingleRibbonTexture(clean, 'solid-grey', this.maxAniso);
      this.frontMat.map = this.texFront;
      this.frontMat.needsUpdate = true;
      this.lastText = clean;
    }
  }

  private ensureScratch(w: number, h: number): CanvasRenderingContext2D | null {
    if (typeof document === 'undefined') return null;
    if (!this.tyreScratch) {
      this.tyreScratch = document.createElement('canvas');
      this.tyreScratchCtx = this.tyreScratch.getContext('2d');
    }
    if (this.tyreScratch.width !== w || this.tyreScratch.height !== h) {
      this.tyreScratch.width = w;
      this.tyreScratch.height = h;
    }
    return this.tyreScratchCtx;
  }

  public renderFrame(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    timeSec: number,
    layers: MaxxisRibbonLayerFlags,
    copy: MaxxisRibbonCustomCopy
  ): void {
    const w = Math.max(2, Math.round(width));
    const h = Math.max(2, Math.round(height));
    const minDim = Math.min(w, h);

    // ── LAYER 1: Obsidian Dark Studio Backdrop ──
    if (layers.studioVignette) {
      const grad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.48,
        minDim * 0.05,
        w * 0.5,
        h * 0.5,
        minDim * 0.72
      );
      grad.addColorStop(0, '#14161B');
      grad.addColorStop(0.55, '#090A0D');
      grad.addColorStop(1, '#020203');
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = '#000000';
    }
    ctx.fillRect(0, 0, w, h);

    const hasGl =
      this.ensureInit() &&
      this.renderer &&
      this.scene &&
      this.camera &&
      this.ringGroup &&
      this.ringSpin &&
      this.frontMesh &&
      this.backMesh &&
      this.backMat;

    // Measured Maxxis RAZR AT811 cutout geometry (1440×1440 PNG):
    //   Tyre opaque bbox: x=[0.0965..0.8236] (cx=0.4601), y=[0.0479..0.950]
    //   Transparent center bore: x=[0.4382..0.5611] (cx=0.4997), y=[0.3056..0.6889]
    // Optical centering puts tyre visual center dead-center at w*0.5:
    //   Left outer tread = 18.0% minDim, Center bore = 48.1%..58.9%, Right sidewall = 82.0%
    const tyreSize = minDim * 0.88;
    const tyreLeft = w * 0.5 - tyreSize * 0.4601;
    const tyreTop = h * 0.5 - tyreSize * 0.502;

    if (hasGl) {
      if (this.lastW !== w || this.lastH !== h) {
        this.lastW = w;
        this.lastH = h;
        this.renderer!.setSize(w, h, false);
        this.camera!.aspect = w / h;
        this.camera!.updateProjectionMatrix();
      }

      this.syncTextures(copy.ribbonText);
      const targetBackTex = layers.hollowOutlineBack ? this.texBackOutline : this.texBackGrey;
      if (this.backMat!.map !== targetBackTex) {
        this.backMat!.map = targetBackTex;
        this.backMat!.needsUpdate = true;
      }

      // Compute exact world-space center & scale so the 3D cylinder:
      //   • Wraps cleanly outside the far-left knobby tread (screen x ≈ 9.8%)
      //   • Curves cleanly right INSIDE the transparent center bore (screen x ≈ 55.6%, well inside 48.1%..58.9%!)
      const camZ = 9.0;
      const fovRad = (34 * Math.PI) / 180;
      const visH = 2 * camZ * Math.tan(fovRad * 0.5);
      const visW = visH * (w / h);
      const visMin = Math.min(visW, visH);

      // Desired screen span relative to canvas center in fraction of minDim:
      //   left turn = -0.402 * minDim, right turn = +0.056 * minDim -> center = -0.173 * minDim, radius = 0.229 * minDim
      const centerOffsetX = -0.173 * visMin;
      const centerOffsetY = 0.002 * visMin;
      const desiredWorldRadius = 0.220 * visMin; // perspective adds ~3.5% on front edge -> exact 0.228*minDim
      const scaleFactor = desiredWorldRadius / 1.18;

      this.camera!.position.set(0, 0, camZ);
      this.camera!.lookAt(0, 0, 0);

      const textScale = clamp(copy.textScale ?? 1.0, 0.65, 1.45);
      this.ringGroup!.position.set(centerOffsetX, centerOffsetY, 0);
      this.ringGroup!.scale.set(scaleFactor, scaleFactor * textScale, scaleFactor);

      const rollRad = (clamp(copy.tiltAngleDeg ?? -14, -34, 34) * Math.PI) / 180;
      const pitchRad = (clamp(copy.pitchAngleDeg ?? 17, 5, 28) * Math.PI) / 180;
      this.ringGroup!.rotation.set(pitchRad, 0, rollRad, 'ZXY');

      // Exact 6.00s seamless constant-velocity full 360° revolution (works seamlessly for both 1× and 2× wraps!)
      const u =
        (((timeSec % MAXXIS_RIBBON_DURATION) + MAXXIS_RIBBON_DURATION) %
          MAXXIS_RIBBON_DURATION) /
        MAXXIS_RIBBON_DURATION;
      this.ringSpin!.rotation.y = u * Math.PI * 2 + 0.52;

      // ── LAYER 2: WebGL BACK-FACE PASS (Behind Tyre — Visible Through Open Center Bore & Left Outer Edge!) ──
      if (layers.backRibbonPass) {
        this.backMesh!.visible = true;
        this.frontMesh!.visible = false;
        this.renderer!.clear();
        this.renderer!.render(this.scene!, this.camera!);
        ctx.drawImage(this.renderer!.domElement, 0, 0, w, h);
      }

      // Render WebGL FRONT-FACE PASS into renderer canvas now so we can use it for both
      // the tread-clipped contact shadow (Layer 3) AND the crisp front ribbon (Layer 4)!
      this.backMesh!.visible = false;
      this.frontMesh!.visible = true;
      this.renderer!.clear();
      this.renderer!.render(this.scene!, this.camera!);
    }

    // ── LAYER 3: Transparent Maxxis RAZR AT811 Tyre Cutout + Soft Tread Contact Shadow ──
    if (this.tyreReady && this.tyreImg) {
      if (hasGl && layers.treadContactShadow) {
        const sCtx = this.ensureScratch(w, h);
        if (sCtx && this.tyreScratch) {
          sCtx.clearRect(0, 0, w, h);
          sCtx.globalCompositeOperation = 'source-over';
          sCtx.globalAlpha = 1;
          sCtx.filter = 'none';
          sCtx.drawImage(this.tyreImg, tyreLeft, tyreTop, tyreSize, tyreSize);

          // Cast soft studio shadow from the front 3D ribbon strictly onto the opaque tyre tread!
          sCtx.save();
          sCtx.globalCompositeOperation = 'source-atop';
          sCtx.globalAlpha = 0.62;
          sCtx.filter = `brightness(0) blur(${Math.max(4, Math.round(minDim * 0.009))}px)`;
          sCtx.drawImage(
            this.renderer!.domElement,
            minDim * 0.005,
            minDim * 0.011,
            w,
            h
          );
          sCtx.restore();

          ctx.drawImage(this.tyreScratch, 0, 0, w, h);
        } else {
          ctx.drawImage(this.tyreImg, tyreLeft, tyreTop, tyreSize, tyreSize);
        }
      } else {
        ctx.drawImage(this.tyreImg, tyreLeft, tyreTop, tyreSize, tyreSize);
      }
    }

    // ── LAYER 4: WebGL FRONT-FACE PASS (Solid Pure White MAXXIS RAZR AT811 Over Front Tread) ──
    if (hasGl) {
      ctx.drawImage(this.renderer!.domElement, 0, 0, w, h);
    }
  }
}

let sharedMaxxisEngine: MaxxisRibbonWebGLEngine | null = null;

export function renderMaxxisRibbonFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layersInput?: Partial<MaxxisRibbonLayerFlags>,
  copyInput?: Partial<MaxxisRibbonCustomCopy>
): void {
  const layers: MaxxisRibbonLayerFlags = {
    ...DEFAULT_MAXXIS_RIBBON_LAYERS,
    ...(layersInput ?? {}),
  };
  const copy: MaxxisRibbonCustomCopy = {
    ...DEFAULT_MAXXIS_RIBBON_COPY,
    ...(copyInput ?? {}),
  };

  if (!sharedMaxxisEngine) {
    sharedMaxxisEngine = new MaxxisRibbonWebGLEngine();
  }
  sharedMaxxisEngine.renderFrame(ctx, width, height, timeSec, layers, copy);
}
