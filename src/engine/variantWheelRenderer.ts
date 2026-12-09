import * as THREE from 'three';
import {
  ForgedWheelAssembly,
  WheelFaceTextureBundle,
  WheelSharedResources,
  applyTextureBundleToAssembly,
  applyWheelFinishToAssembly,
  buildWheelFaceTextureBundle,
  createFallbackCovertTextureBundle,
  createForgedWheelAssembly,
  createWheelSharedResources,
} from './variantWheelModel';
import {
  DEFAULT_VARIANT_WHEEL_COPY,
  DEFAULT_VARIANT_WHEEL_LAYERS,
  FUEL_COVERT_DEFAULT_FRONT_URL,
  VARIANT_WHEEL_DURATION,
  VariantWheelCustomCopy,
  VariantWheelImages,
  VariantWheelLayerFlags,
} from './variantWheelTimeline';

const DEG = Math.PI / 180;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

/**
 * Generates an automotive bright white-cyclorama PMREM environment map specifically sculpted
 * for MATTE-BLACK off-road forged wheels:
 *   - Wide overhead & wrap-around pure-white studio softboxes skim silvery-white specular
 *     highlights across the matte-black beadlock ring, 10 sculpted spokes, and deep barrel belly.
 *   - Crisp dark negative-fill contrast flags make the 6 chrome lug nuts, chrome valve stem,
 *     and silver Fuel F-shield center cap gleam like real studio product photography.
 */
function buildMatteBlackAutomotiveStudioEnv(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xeef2f6);

  const addPanel = (
    w: number,
    h: number,
    pos: [number, number, number],
    rot: [number, number, number],
    colorHex: number,
    intensity = 1,
  ) => {
    const geom = new THREE.PlaneGeometry(w, h);
    const col = new THREE.Color(colorHex).multiplyScalar(intensity);
    const mat = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.rotation.set(rot[0], rot[1], rot[2]);
    envScene.add(mesh);
  };

  // Large overhead automotive studio softbox (gives crisp sheen across curved barrel & beadlock bevels)
  addPanel(20, 12, [0, 8.8, 2.5], [Math.PI * 0.44, 0, 0], 0xffffff, 2.5);
  // Front-top grazing key strip (illuminates matte-black spoke faces & debossed FUEL lettering)
  addPanel(16, 5.5, [0, 5.2, 9.5], [0.42, 0, 0], 0xffffff, 2.3);
  // Left & Right wrap softboxes (carves out 3D concave dish depth as the wheel sweeps +68° → -48°)
  addPanel(11, 14, [-9.2, 1.5, 4.2], [0, Math.PI * 0.36, 0], 0xf6f9fc, 2.1);
  addPanel(11, 14, [9.2, 1.5, 4.2], [0, -Math.PI * 0.36, 0], 0xf6f9fc, 2.1);
  // Subtle lower studio bounce floor fill so underside of matte-black barrel never crushes to flat black
  addPanel(22, 14, [0, -8.5, 2.0], [-Math.PI * 0.5, 0, 0], 0xdde4ec, 1.35);

  // Dark studio negative-fill contrast flags (gives razor crisp highlights on chrome lug nuts & valve stem)
  addPanel(4.2, 14, [-5.6, 0.2, 7.6], [0, 0.48, 0], 0x101318, 1.0);
  addPanel(4.2, 14, [5.6, 0.2, 7.6], [0, -0.48, 0], 0x101318, 1.0);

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

class FuelCovertWebGLEngine {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private brightEnv: THREE.Texture;
  private shared: WheelSharedResources;

  // 3 synchronized 3D Fuel Covert D694 wheels: Hero Center + Mirrored Top & Bottom Canyon Rims
  private wheelHero: ForgedWheelAssembly;
  private wheelTop: ForgedWheelAssembly;
  private wheelBottom: ForgedWheelAssembly;

  private keyLight: THREE.DirectionalLight;
  private fillLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private underFillLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;

  private activeBundle: WheelFaceTextureBundle;
  private defaultFuelImg: HTMLImageElement | null = null;
  private defaultFuelLoaded = false;

  private lastW = 0;
  private lastH = 0;
  private lastFinishKey = '';
  private lastTextureKey = '';

  constructor() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(1);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.24;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(35, 9 / 16, 0.1, 80);
    this.camera.position.set(0, 0, 7.2);

    this.brightEnv = buildMatteBlackAutomotiveStudioEnv(this.renderer);
    this.scene.environment = this.brightEnv;

    // Sculpted automotive 4-point lighting calibrated specifically for Matte Black off-road wheels
    this.hemiLight = new THREE.HemisphereLight(0xffffff, 0xcad3de, 1.3);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xffffff, 2.75);
    this.keyLight.position.set(3.8, 6.2, 8.8);
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.DirectionalLight(0xf0f5fb, 1.85);
    this.fillLight.position.set(-5.8, 1.2, 7.4);
    this.scene.add(this.fillLight);

    this.rimLight = new THREE.DirectionalLight(0xffffff, 2.1);
    this.rimLight.position.set(0.0, 5.5, -5.8);
    this.scene.add(this.rimLight);

    this.underFillLight = new THREE.DirectionalLight(0xe2e9f2, 1.15);
    this.underFillLight.position.set(0.0, -5.2, 5.5);
    this.scene.add(this.underFillLight);

    this.shared = createWheelSharedResources();
    const maxAniso = Math.min(16, this.renderer.capabilities.getMaxAnisotropy());
    this.activeBundle = createFallbackCovertTextureBundle(maxAniso);

    this.wheelHero = createForgedWheelAssembly(
      this.shared,
      this.activeBundle,
      DEFAULT_VARIANT_WHEEL_COPY,
    );
    this.wheelTop = createForgedWheelAssembly(
      this.shared,
      this.activeBundle,
      DEFAULT_VARIANT_WHEEL_COPY,
    );
    this.wheelBottom = createForgedWheelAssembly(
      this.shared,
      this.activeBundle,
      DEFAULT_VARIANT_WHEEL_COPY,
    );

    this.scene.add(this.wheelHero.root);
    this.scene.add(this.wheelTop.root);
    this.scene.add(this.wheelBottom.root);

    // Preload the user's real Fuel Off-Road Covert D694 transparent PNG automatically
    const preload = new Image();
    preload.crossOrigin = 'anonymous';
    preload.onload = () => {
      this.defaultFuelImg = preload;
      this.defaultFuelLoaded = true;
      this.lastTextureKey = ''; // Force immediate texture upgrade on next frame
    };
    preload.src = FUEL_COVERT_DEFAULT_FRONT_URL;
  }

  private ensureSize(w: number, h: number) {
    if (this.lastW === w && this.lastH === h) return;
    this.lastW = w;
    this.lastH = h;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  private syncMaterialsAndTextures(
    copy: VariantWheelCustomCopy,
    layers: VariantWheelLayerFlags,
    customImages?: VariantWheelImages,
  ) {
    const finishKey = `${copy.spokeFinish}|${copy.lipFinish}`;
    if (finishKey !== this.lastFinishKey) {
      this.lastFinishKey = finishKey;
      applyWheelFinishToAssembly(this.wheelHero, copy);
      applyWheelFinishToAssembly(this.wheelTop, copy);
      applyWheelFinishToAssembly(this.wheelBottom, copy);
    }

    const userFaceImg = customImages?.frontFace ?? null;
    const activeImg = userFaceImg ?? (this.defaultFuelLoaded ? this.defaultFuelImg : null);
    const isDefaultFuel = !userFaceImg && Boolean(activeImg);
    const texKey = activeImg
      ? `${activeImg.src}|${layers.autoKnockoutWhiteBg ? 'ko' : 'raw'}|${isDefaultFuel ? 'fuel' : 'custom'}`
      : 'fallback';

    if (texKey !== this.lastTextureKey && activeImg) {
      this.lastTextureKey = texKey;
      const maxAniso = Math.min(16, this.renderer.capabilities.getMaxAnisotropy());
      const nextBundle = buildWheelFaceTextureBundle(
        activeImg,
        layers.autoKnockoutWhiteBg !== false,
        isDefaultFuel,
        maxAniso,
      );
      applyTextureBundleToAssembly(this.wheelHero, nextBundle);
      applyTextureBundleToAssembly(this.wheelTop, nextBundle);
      applyTextureBundleToAssembly(this.wheelBottom, nextBundle);
      this.activeBundle.dispose();
      this.activeBundle = nextBundle;
    }

    const showHardware = layers.hardwareBolts !== false;
    this.wheelHero.hardwareGroup.visible = showHardware;
    this.wheelTop.hardwareGroup.visible = showHardware;
    this.wheelBottom.hardwareGroup.visible = showHardware;
  }

  public renderTo2DCanvas(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    timeSec: number,
    layers: VariantWheelLayerFlags,
    copy: VariantWheelCustomCopy,
    customImages?: VariantWheelImages,
  ) {
    const t = ((timeSec % VARIANT_WHEEL_DURATION) + VARIANT_WHEEL_DURATION) % VARIANT_WHEEL_DURATION;
    const p = clamp01(t / VARIANT_WHEEL_DURATION);

    // ------------------------------------------------------------------------
    // PASS 1: BRIGHT ARCHITECTURAL WHITE STUDIO CYCLORAMA BACKDROP
    // ------------------------------------------------------------------------
    const bg = ctx.createRadialGradient(
      width * 0.5,
      height * 0.48,
      width * 0.08,
      width * 0.5,
      height * 0.5,
      height * 0.72,
    );
    bg.addColorStop(0, '#f4f7fa');
    bg.addColorStop(0.62, '#eaeff3');
    bg.addColorStop(1, '#dce3ea');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // ------------------------------------------------------------------------
    // PASS 2: DEPTH-OCCLUDED STUDIO TYPOGRAPHY (DRAWN BEHIND 3D HERO WHEEL!)
    // ------------------------------------------------------------------------
    if (layers.typographyOverlay !== false) {
      drawStudioCanyonTypography(ctx, width, height, t, copy);
    }

    // ------------------------------------------------------------------------
    // PASS 3: 3D WEBGL PBR FUEL COVERT D694 WHEELS ON TOP (REAL OCCLUSION!)
    // ------------------------------------------------------------------------
    const targetW = Math.max(360, Math.min(1280, Math.round(width)));
    const targetH = Math.max(360, Math.min(2276, Math.round(height)));
    this.ensureSize(targetW, targetH);
    this.syncMaterialsAndTextures(copy, layers, customImages);

    this.scene.environment = this.brightEnv;
    this.scene.environmentIntensity = layers.studioReflections !== false ? 1.28 : 0.65;
    this.renderer.toneMappingExposure = 1.24;

    const isWide = targetW / targetH > 0.75;
    this.camera.fov = isWide ? 42 : 35;
    this.camera.position.set(0, 0, 7.2);
    this.camera.lookAt(0, 0, 0);
    this.camera.updateProjectionMatrix();

    // Center Hero Fuel Covert D694 Wheel:
    //   0.00s: Compact right-3/4 (+68° yaw showing beefy matte-black barrel & deep-dish profile)
    //   3.50s: Passes dead-on straight front (0° yaw showcasing full Covert D694 face & 6 chrome lugs)
    //   6.70s: Scales to hero full-frame presence turning to aggressive left-3/4 (-48° yaw),
    //          physically sweeping across the typography behind it!
    this.wheelHero.root.visible = true;
    const heroScale = lerp(0.56, 1.38, p);
    const heroYaw = lerp(68 * DEG, -48 * DEG, p);
    const heroPitch = lerp(11 * DEG, 2.5 * DEG, p);
    const heroRoll = lerp(-8 * DEG, -1.5 * DEG, p);
    this.wheelHero.root.scale.setScalar(heroScale);
    this.wheelHero.root.position.set(0, lerp(0.05, -0.02, p), 0.16);
    this.wheelHero.root.rotation.order = 'YXZ';
    this.wheelHero.root.rotation.set(heroPitch, heroYaw, heroRoll);
    // Gentle continuous hub rotation so light glints smoothly off all 6 chrome lugs & beadlock bolts
    this.wheelHero.spinGroup.rotation.z = lerp(-0.18, 0.34, p);

    // Mirrored Giant Top & Bottom Canyon Fuel Covert Rims
    const showMirrored = layers.mirroredFrameRims !== false;
    this.wheelTop.root.visible = showMirrored;
    this.wheelBottom.root.visible = showMirrored;

    if (showMirrored) {
      const canyonScale = isWide ? 2.15 : 2.28;
      const canyonY = isWide ? 2.32 : 2.38;

      // Top Giant Rim (tilted steeply downward toward camera, slowly rotating)
      this.wheelTop.root.scale.setScalar(canyonScale);
      this.wheelTop.root.position.set(0, canyonY, -0.45);
      this.wheelTop.root.rotation.order = 'XYZ';
      this.wheelTop.root.rotation.set(66 * DEG, 0, 0);
      this.wheelTop.spinGroup.rotation.z = lerp(0.1, 0.62, p);

      // Bottom Giant Mirrored Rim (tilted steeply upward toward camera, counter-rotating)
      this.wheelBottom.root.scale.setScalar(canyonScale);
      this.wheelBottom.root.position.set(0, -canyonY, -0.45);
      this.wheelBottom.root.rotation.order = 'XYZ';
      this.wheelBottom.root.rotation.set(-66 * DEG, 0, 0);
      this.wheelBottom.spinGroup.rotation.z = lerp(-0.1, -0.62, p);
    }

    this.renderer.render(this.scene, this.camera);
    ctx.drawImage(this.renderer.domElement, 0, 0, width, height);
  }
}

// ============================================================================
// ARCHITECTURAL STUDIO TYPOGRAPHY (DRAWN PHYSICALLY BEHIND THE 3D HERO WHEEL)
// ============================================================================

const FONT_DISPLAY = '"Archivo", "Plus Jakarta Sans", sans-serif';
const FONT_SANS = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  trackingPx: number,
  align: 'left' | 'center' | 'right',
  maxWidth?: number,
  stretchX = 1.0,
) {
  if (!text) return;
  ctx.textBaseline = 'middle';

  let totalW = 0;
  for (let i = 0; i < text.length; i++) {
    totalW += ctx.measureText(text[i]).width;
    if (i < text.length - 1) totalW += trackingPx;
  }

  const effectiveW = totalW * stretchX;
  const fitScale = maxWidth && effectiveW > maxWidth ? maxWidth / effectiveW : 1;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(stretchX * fitScale, fitScale);

  let cursorX = 0;
  if (align === 'center') cursorX = -totalW * 0.5;
  else if (align === 'right') cursorX = -totalW;

  ctx.textAlign = 'left';
  for (let i = 0; i < text.length; i++) {
    ctx.fillText(text[i], cursorX, 0);
    cursorX += ctx.measureText(text[i]).width + trackingPx;
  }
  ctx.restore();
}

function drawStudioCanyonTypography(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  copy: VariantWheelCustomCopy,
) {
  // Exact reference fade-in cadence: 1.15s – 2.25s
  const fade = smoothstep((t - 1.12) / 1.12);
  if (fade <= 0.002) return;

  const u = Math.min(width / 720, height / 1280);
  const padX = Math.max(width * 0.075, 42 * u);
  const slideUp = (1 - fade) * 14 * u;

  const brand = (copy.brandName || 'FUEL').toUpperCase();
  const model = (copy.modelCode || 'COVERT // D694').toUpperCase();
  const collection = (copy.collectionName || 'MATTE BLACK · 6-LUG').toUpperCase();
  const credit = (copy.subCredit || 'BY FUEL OFF-ROAD WHEELS').toUpperCase();

  ctx.save();
  ctx.globalAlpha = fade;

  // Top-right bold architectural brand lockup (exact position below top mirrored rim)
  const topRightX = width - padX;
  const topRightY = height * 0.295 + slideUp;

  ctx.font = `800 ${(32 * u).toFixed(1)}px ${FONT_DISPLAY}`;
  ctx.fillStyle = '#0d0f12';
  drawTrackedText(ctx, brand, topRightX, topRightY, 1.4 * u, 'right', width * 0.44, 1.18);

  ctx.font = `800 ${(22 * u).toFixed(1)}px ${FONT_DISPLAY}`;
  ctx.fillStyle = '#181b20';
  drawTrackedText(
    ctx,
    model,
    topRightX,
    topRightY + 30 * u,
    0.8 * u,
    'right',
    width * 0.44,
    1.12,
  );

  // Bottom-left architectural collection credit (exact position above bottom mirrored rim)
  const botLeftX = padX;
  const botLeftY = height * 0.688 + slideUp * 0.6;

  ctx.font = `700 ${(19 * u).toFixed(1)}px ${FONT_SANS}`;
  ctx.fillStyle = '#1f2329';
  drawTrackedText(ctx, collection, botLeftX, botLeftY, 0.9 * u, 'left', width * 0.48, 1.04);

  ctx.font = `600 ${(11.5 * u).toFixed(1)}px ${FONT_SANS}`;
  ctx.fillStyle = '#5a6270';
  drawTrackedText(ctx, credit, botLeftX, botLeftY + 21 * u, 0.7 * u, 'left', width * 0.48, 1.0);

  ctx.restore();
}

let singletonEngine: FuelCovertWebGLEngine | null = null;

function getEngine(): FuelCovertWebGLEngine {
  if (!singletonEngine) {
    singletonEngine = new FuelCovertWebGLEngine();
  }
  return singletonEngine;
}

export function renderVariantWheelFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layers: VariantWheelLayerFlags = DEFAULT_VARIANT_WHEEL_LAYERS,
  copy: VariantWheelCustomCopy = DEFAULT_VARIANT_WHEEL_COPY,
  customImages?: VariantWheelImages,
) {
  getEngine().renderTo2DCanvas(ctx, width, height, timeSec, layers, copy, customImages);
}
