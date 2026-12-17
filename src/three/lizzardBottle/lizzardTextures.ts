import * as THREE from 'three';

export interface LizzardTextureBundle {
  powderNormal: THREE.CanvasTexture;
  powderRoughness: THREE.CanvasTexture;
  powderCoatNormal: THREE.CanvasTexture;
  powderCoatRoughness: THREE.CanvasTexture;
  steelBrushedNormal: THREE.CanvasTexture;
  steelBrushedRoughness: THREE.CanvasTexture;
  bodyOrganicRoughness: THREE.CanvasTexture;
  capOrganicRoughness: THREE.CanvasTexture;
  bodyEmblemNormal: THREE.CanvasTexture;
  bodyEmblemRoughness: THREE.CanvasTexture;
  bodyEmblemAo: THREE.CanvasTexture;
  collarNormal: THREE.CanvasTexture;
  collarRoughness: THREE.CanvasTexture;
  collarBump: THREE.CanvasTexture;
  baseUndersideNormal: THREE.CanvasTexture;
  baseUndersideRoughness: THREE.CanvasTexture;
  baseUndersideColor: THREE.CanvasTexture;
  floorShadow: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Converts a float grayscale heightfield [0..1] into a tangent-space normal map CanvasTexture.
 * Uses toroidal horizontal wrapping (`wrapX = true`) so cylindrical seams are 100% invisible.
 */
function heightFieldToNormalCanvas(
  height: Float32Array,
  width: number,
  heightPx: number,
  strength: number,
  wrapX = true,
  wrapY = false
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = heightPx;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(width, heightPx);
  const out = img.data;

  const sample = (x: number, y: number): number => {
    const xx = wrapX ? ((x % width) + width) % width : Math.max(0, Math.min(width - 1, x));
    const yy = wrapY ? ((y % heightPx) + heightPx) % heightPx : Math.max(0, Math.min(heightPx - 1, y));
    return height[yy * width + xx];
  };

  for (let y = 0; y < heightPx; y++) {
    for (let x = 0; x < width; x++) {
      // 3x3 Sobel kernel for smooth anti-aliased bevel gradients
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dX = (tr + 2 * r + br) - (tl + 2 * l + bl);
      const dY = (bl + 2 * b + br) - (tl + 2 * t + tr);

      // OpenGL tangent-space convention (+X right, +Y up, +Z out)
      let nx = -dX * strength;
      let ny = dY * strength;
      let nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const idx = (y * width + x) * 4;
      out[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      out[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      out[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      out[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas;
}

/** 2-pass separable box blur over a float heightfield for realistic molded bevels. */
function blurHeightField(
  src: Float32Array,
  width: number,
  heightPx: number,
  radius: number,
  wrapX = true
): Float32Array {
  if (radius <= 0) return src;
  const tmp = new Float32Array(width * heightPx);
  const dst = new Float32Array(width * heightPx);
  const denom = radius * 2 + 1;

  for (let y = 0; y < heightPx; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      let acc = 0;
      for (let k = -radius; k <= radius; k++) {
        const xx = wrapX ? ((x + k) % width + width) % width : Math.max(0, Math.min(width - 1, x + k));
        acc += src[row + xx];
      }
      tmp[row + x] = acc / denom;
    }
  }

  for (let y = 0; y < heightPx; y++) {
    for (let x = 0; x < width; x++) {
      let acc = 0;
      for (let k = -radius; k <= radius; k++) {
        const yy = Math.max(0, Math.min(heightPx - 1, y + k));
        acc += tmp[yy * width + x];
      }
      dst[y * width + x] = acc / denom;
    }
  }

  return dst;
}

/** Smooth satin finish tile (zero noisy speckles) for shoulder, neck, and base continuity. */
function buildPowdercoatTile(maxAnisotropy: number) {
  const size = 64;

  // Flat neutral tangent-space normal (128, 128, 255) for a completely smooth satin finish
  const nCanvas = document.createElement('canvas');
  nCanvas.width = size;
  nCanvas.height = size;
  const nCtx = nCanvas.getContext('2d')!;
  nCtx.fillStyle = 'rgb(128, 128, 255)';
  nCtx.fillRect(0, 0, size, size);
  const powderNormal = new THREE.CanvasTexture(nCanvas);
  powderNormal.wrapS = THREE.RepeatWrapping;
  powderNormal.wrapT = THREE.RepeatWrapping;
  powderNormal.anisotropy = maxAnisotropy;

  // Uniform smooth roughness value (240)
  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;
  rCtx.fillStyle = 'rgb(240, 240, 240)';
  rCtx.fillRect(0, 0, size, size);
  const powderRoughness = new THREE.CanvasTexture(rCanvas);
  powderRoughness.wrapS = THREE.RepeatWrapping;
  powderRoughness.wrapT = THREE.RepeatWrapping;
  powderRoughness.anisotropy = maxAnisotropy;

  return { powderNormal, powderRoughness };
}

/**
 * Generates an authentic ultra-fine matte electrostatic powder-coat micro-finish
 * matching the soft tactile powder-coated flask skin in `bare-650-sage-steel-neck_a63df23b.jpg`
 * (3-pass toroidal Gaussian-smoothed fine pebble — zero harsh grain, realistic macro sheen!).
 */
function buildPowderCoatMicroMaps(maxAnisotropy: number) {
  const S = 512;
  let state = 0x51a7e3d9;
  const rand = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0xffffffff;
  };

  let cur = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) cur[i] = rand();

  const tmp = new Float32Array(S * S);
  const next = new Float32Array(S * S);

  // 3 toroidal Gaussian passes turn raw white noise into organic soft powder-coat micro-dimples
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const xm1 = (x - 1 + S) & (S - 1);
        const xp1 = (x + 1) & (S - 1);
        tmp[row + x] = cur[row + xm1] * 0.25 + cur[row + x] * 0.5 + cur[row + xp1] * 0.25;
      }
    }
    for (let y = 0; y < S; y++) {
      const ym1 = ((y - 1 + S) & (S - 1)) * S;
      const y0 = y * S;
      const yp1 = ((y + 1) & (S - 1)) * S;
      for (let x = 0; x < S; x++) {
        next[y0 + x] = tmp[ym1 + x] * 0.25 + tmp[y0 + x] * 0.5 + tmp[yp1 + x] * 0.25;
      }
    }
    cur.set(next);
  }

  let lo = 1;
  let hi = 0;
  for (let i = 0; i < cur.length; i++) {
    if (cur[i] < lo) lo = cur[i];
    if (cur[i] > hi) hi = cur[i];
  }
  const span = Math.max(1e-5, hi - lo);
  for (let i = 0; i < cur.length; i++) {
    cur[i] = (cur[i] - lo) / span;
  }

  const normalCanvas = heightFieldToNormalCanvas(cur, S, S, 0.22, true, true);
  const powderCoatNormal = new THREE.CanvasTexture(normalCanvas);
  powderCoatNormal.wrapS = THREE.RepeatWrapping;
  powderCoatNormal.wrapT = THREE.RepeatWrapping;
  powderCoatNormal.repeat.set(9, 18);
  powderCoatNormal.anisotropy = maxAnisotropy;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = S;
  rCanvas.height = S;
  const rCtx = rCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(S, S);
  for (let i = 0; i < S * S; i++) {
    const val = Math.round((0.92 + cur[i] * 0.08) * 255);
    const p = i * 4;
    rImg.data[p] = val;
    rImg.data[p + 1] = val;
    rImg.data[p + 2] = val;
    rImg.data[p + 3] = 255;
  }
  rCtx.putImageData(rImg, 0, 0);
  const powderCoatRoughness = new THREE.CanvasTexture(rCanvas);
  powderCoatRoughness.wrapS = THREE.RepeatWrapping;
  powderCoatRoughness.wrapT = THREE.RepeatWrapping;
  powderCoatRoughness.repeat.set(9, 18);
  powderCoatRoughness.anisotropy = maxAnisotropy;

  return { powderCoatNormal, powderCoatRoughness };
}

/**
 * Generates authentic circumferential lathe-brushed 304 stainless steel maps (horizontal grain along U)
 * matching the rolled/spun brushed stainless threaded neck in `bare-650-sage-steel-neck_a63df23b.jpg`.
 */
function buildBrushedStainlessSteelMaps(maxAnisotropy: number) {
  const W = 512;
  const H = 512;
  let state = 0x73c419af;
  const rand = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0xffffffff;
  };

  // Row-dominant lathe grooves + ultra-long horizontal brushed streaks for authentic spun 304 stainless
  const rowBase = new Float32Array(H);
  for (let y = 0; y < H; y++) {
    rowBase[y] = rand();
  }
  // Light vertical smoothing on row profile so grooves have realistic brushed tool width
  const rowSmooth = new Float32Array(H);
  for (let y = 0; y < H; y++) {
    const ym1 = (y - 1 + H) & (H - 1);
    const yp1 = (y + 1) & (H - 1);
    rowSmooth[y] = rowBase[ym1] * 0.22 + rowBase[y] * 0.56 + rowBase[yp1] * 0.22;
  }

  const height = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const phase1 = rand() * Math.PI * 2;
    const phase2 = rand() * Math.PI * 2;
    const amp = 0.08 + rand() * 0.14;
    const base = rowSmooth[y];
    for (let x = 0; x < W; x++) {
      const u = (x / W) * Math.PI * 2;
      const streak =
        Math.sin(u * 2 + phase1) * 0.5 +
        Math.sin(u * 5 + phase2) * 0.3 +
        Math.cos(u * 11 - phase1) * 0.2;
      height[y * W + x] = Math.max(0, Math.min(1, base * 0.82 + 0.09 + streak * amp));
    }
  }

  const normalCanvas = heightFieldToNormalCanvas(height, W, H, 0.20, true, true);
  const steelBrushedNormal = new THREE.CanvasTexture(normalCanvas);
  steelBrushedNormal.wrapS = THREE.RepeatWrapping;
  steelBrushedNormal.wrapT = THREE.RepeatWrapping;
  steelBrushedNormal.repeat.set(3, 4);
  steelBrushedNormal.anisotropy = maxAnisotropy;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = W;
  rCanvas.height = H;
  const rCtx = rCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(W, H);
  for (let i = 0; i < W * H; i++) {
    // Subtle roughness sheen banding [0.74..1.0] across brushed horizontal tracks
    const val = Math.round((0.74 + height[i] * 0.26) * 255);
    const p = i * 4;
    rImg.data[p] = val;
    rImg.data[p + 1] = val;
    rImg.data[p + 2] = val;
    rImg.data[p + 3] = 255;
  }
  rCtx.putImageData(rImg, 0, 0);
  const steelBrushedRoughness = new THREE.CanvasTexture(rCanvas);
  steelBrushedRoughness.wrapS = THREE.RepeatWrapping;
  steelBrushedRoughness.wrapT = THREE.RepeatWrapping;
  steelBrushedRoughness.repeat.set(3, 4);
  steelBrushedRoughness.anisotropy = maxAnisotropy;

  return { steelBrushedNormal, steelBrushedRoughness };
}

/**
 * Generates silky-smooth, ultra-low-frequency organic roughness breakup maps (ZERO grain/speckle!).
 * Real smooth satin bottles & molded lids aren't mathematically uniform — subtle macro sheen drift
 * breaks up sterile CG highlights so reflections breathe naturally like a real photograph.
 */
function buildOrganicSheenMaps(maxAnisotropy: number) {
  const makeSmoothDriftMap = (
    seedOffset: number,
    minVal: number,
    maxVal: number
  ): THREE.CanvasTexture => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const img = ctx.createImageData(size, size);

    for (let y = 0; y < size; y++) {
      const v = (y / size) * Math.PI * 2;
      for (let x = 0; x < size; x++) {
        const u = (x / size) * Math.PI * 2;
        // Seamless toroidal smooth harmonic waves (guaranteed 100% tileable, zero grain!)
        const w1 =
          Math.sin(u * 2 + seedOffset) * Math.cos(v * 2 - seedOffset * 0.7) * 0.45 +
          Math.sin(u * 3 - v * 2 + seedOffset * 1.3) * 0.30 +
          Math.cos(u * 5 + v * 3 - seedOffset * 0.5) * 0.15 +
          Math.sin(u * 7 - v * 5 + seedOffset * 2.1) * 0.10;
        const t = Math.max(0, Math.min(1, 0.5 + w1 * 0.5));
        const val = Math.round((minVal + (maxVal - minVal) * t) * 255);
        const idx = (y * size + x) * 4;
        img.data[idx] = val;
        img.data[idx + 1] = val;
        img.data[idx + 2] = val;
        img.data[idx + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = maxAnisotropy;
    return tex;
  };

  // Very subtle ±6% organic roughness drift on smooth bottle paint (keeps finish silky-smooth!)
  const bodyOrganicRoughness = makeSmoothDriftMap(1.4, 0.89, 1.0);
  // Subtle ±8% organic sheen variation on molded polypropylene lid
  const capOrganicRoughness = makeSmoothDriftMap(4.7, 0.86, 1.0);

  return { bodyOrganicRoughness, capOrganicRoughness };
}

/**
 * Draws the exact stamped/debossed Lizzard Shield Crest observed in the lower-front
 * crops of both Matte Black and Espresso Plum photos onto a completely smooth satin cylinder wall.
 */
function buildBodyEmblemMaps(maxAnisotropy: number) {
  const W = 2048;
  const H = 1024;

  // 1. Draw clean vector height mask of the stamped shield crest onto an offscreen canvas.
  // Neutral surface = 128 (0.5). Recessed stamped grooves = darker (< 128). Slightly raised lip = lighter (> 128).
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = W;
  maskCanvas.height = H;
  const ctx = maskCanvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, W, H);

  // Cylindrical body UV mapping:
  // Rotated -90° around Y so u = 0.25 faces +Z front; lower emblem sits at v ≈ 0.145 -> canvasY = H * 0.855.
  const cx = W * 0.25;
  const cy = H * 0.855;
  const scaleX = 1.206;
  const scaleY = 1.0;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scaleX, scaleY);

  const sw = 128;
  const sh = 148;
  const left = -sw * 0.5;
  const right = sw * 0.5;
  const top = -sh * 0.5;
  const bottom = sh * 0.5;

  const traceOuterShield = () => {
    ctx.beginPath();
    // Shallow convex arched top edge from top-left to top-right
    ctx.moveTo(left + 2, top + 12);
    ctx.quadraticCurveTo(0, top - 6, right - 2, top + 14);
    // Crisp straight vertical right wall down to bottom-right corner
    ctx.lineTo(right - 2, bottom - 4);
    // Sweeping convex lower-left quarter-arc up to mid-left
    ctx.quadraticCurveTo(right - 46, bottom + 2, left + 12, bottom - 34);
    ctx.quadraticCurveTo(left - 4, bottom - 68, left + 2, top + 12);
    ctx.closePath();
  };

  // Subtle raised outer stamping lip
  ctx.save();
  traceOuterShield();
  ctx.strokeStyle = '#969696';
  ctx.lineWidth = 9;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();

  // Crisp outer shield debossed outline groove
  ctx.save();
  traceOuterShield();
  ctx.fillStyle = '#787878';
  ctx.fill();
  ctx.strokeStyle = '#242424';
  ctx.lineWidth = 5.8;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();

  // Inner lower-left sweeping crescent band
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(left + 12, bottom - 56);
  ctx.quadraticCurveTo(left + 20, bottom - 18, right - 6, bottom - 14);
  ctx.strokeStyle = '#1c1c1c';
  ctx.lineWidth = 7.0;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Raised ridge immediately above the crescent groove
  ctx.beginPath();
  ctx.moveTo(left + 16, bottom - 63);
  ctx.quadraticCurveTo(left + 25, bottom - 26, right - 6, bottom - 22);
  ctx.strokeStyle = '#aaaaaa';
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();

  // Interior stylized Lizzard curled crest
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(left + 14, top + 62);
  ctx.quadraticCurveTo(-4, top + 72, 16, top + 90);
  ctx.lineTo(right - 10, bottom - 40);
  ctx.quadraticCurveTo(18, bottom - 34, 4, bottom - 46);
  ctx.quadraticCurveTo(-8, bottom - 56, 8, bottom - 64);
  ctx.quadraticCurveTo(22, bottom - 70, 34, bottom - 56);
  ctx.strokeStyle = '#1e1e1e';
  ctx.lineWidth = 6.4;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(10, top + 92);
  ctx.lineTo(right - 14, bottom - 44);
  ctx.quadraticCurveTo(22, bottom - 42, 10, bottom - 52);
  ctx.closePath();
  ctx.fillStyle = '#3c3c3c';
  ctx.fill();

  // Crisp vertical inner bevel highlight along right wall
  ctx.beginPath();
  ctx.moveTo(right - 7, top + 18);
  ctx.lineTo(right - 7, bottom - 12);
  ctx.strokeStyle = '#b0b0b0';
  ctx.lineWidth = 3.0;
  ctx.stroke();
  ctx.restore();

  ctx.restore();

  // Extract heightfield & feather gently so the die-stamped steel edge has smooth molded shoulders
  const maskData = ctx.getImageData(0, 0, W, H).data;
  const emblemRaw = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    emblemRaw[i] = maskData[i * 4] / 255;
  }
  const emblemSmooth = blurHeightField(emblemRaw, W, H, 2, true);

  // Pure smooth satin surface across the entire body wall (zero grain noise!)
  const aoCanvas = document.createElement('canvas');
  aoCanvas.width = W;
  aoCanvas.height = H;
  const aoCtx = aoCanvas.getContext('2d')!;
  const aoImg = aoCtx.createImageData(W, H);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = W;
  roughCanvas.height = H;
  const roughCtx = roughCanvas.getContext('2d')!;
  const roughImg = roughCtx.createImageData(W, H);

  for (let i = 0; i < W * H; i++) {
    const emb = emblemSmooth[i];
    const pIdx = i * 4;

    // Subtle ambient occlusion inside stamped emblem grooves only
    const grooveDepth = Math.max(0, 0.5 - emb);
    const aoVal = Math.round(Math.max(162, 255 - grooveDepth * 230));
    aoImg.data[pIdx] = aoVal;
    aoImg.data[pIdx + 1] = aoVal;
    aoImg.data[pIdx + 2] = aoVal;
    aoImg.data[pIdx + 3] = 255;

    // Perfectly smooth uniform satin roughness (255 = 1.0) matching shoulder & base with zero seam
    const rVal = Math.round(Math.max(215, Math.min(255, 255 - Math.abs(emb - 0.5) * 45)));
    roughImg.data[pIdx] = rVal;
    roughImg.data[pIdx + 1] = rVal;
    roughImg.data[pIdx + 2] = rVal;
    roughImg.data[pIdx + 3] = 255;
  }

  aoCtx.putImageData(aoImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);

  const normalCanvas = heightFieldToNormalCanvas(emblemSmooth, W, H, 2.2, true, false);
  const bodyEmblemNormal = new THREE.CanvasTexture(normalCanvas);
  bodyEmblemNormal.wrapS = THREE.RepeatWrapping;
  bodyEmblemNormal.wrapT = THREE.ClampToEdgeWrapping;
  bodyEmblemNormal.anisotropy = maxAnisotropy;

  const bodyEmblemRoughness = new THREE.CanvasTexture(roughCanvas);
  bodyEmblemRoughness.wrapS = THREE.RepeatWrapping;
  bodyEmblemRoughness.wrapT = THREE.ClampToEdgeWrapping;
  bodyEmblemRoughness.anisotropy = maxAnisotropy;

  const bodyEmblemAo = new THREE.CanvasTexture(aoCanvas);
  bodyEmblemAo.wrapS = THREE.RepeatWrapping;
  bodyEmblemAo.wrapT = THREE.ClampToEdgeWrapping;
  bodyEmblemAo.anisotropy = maxAnisotropy;

  return { bodyEmblemNormal, bodyEmblemRoughness, bodyEmblemAo };
}

/**
 * Draws the exact repeating molded `LIZZARD ≡` grip band around the wide-mouth collar & silicone band:
 * 4× repeats around 360° drawn in true physical millimeter coordinates (`215.83 mm × 10.6 mm` mapped to
 * `4096 × 256` px) so horizontal, vertical, and diagonal strokes have identical 3D physical thickness
 * and letters like `A`, `R`, and `D` keep crisp, wide-open inner counters (including the clean triangular
 * cutout inside `A`) matching the real Lizzard silicone bands.
 */
function buildCollarEmbossMaps(maxAnisotropy: number) {
  const W = 4096;
  const H = 256;
  const C_MM = Math.PI * 2 * 34.35; // 215.83 mm circumference
  const H_MM = 10.6; // 10.6 mm real band height
  const pxPerMmX = W / C_MM; // ~18.98 px/mm
  const pxPerMmY = H / H_MM; // ~24.15 px/mm

  const hCanvas = document.createElement('canvas');
  hCanvas.width = W;
  hCanvas.height = H;
  const ctx = hCanvas.getContext('2d')!;

  // Matte recessed floor of the grip channel
  ctx.fillStyle = '#282828';
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.scale(pxPerMmX, pxPerMmY);

  // Top & bottom continuous framing bead rails
  ctx.fillStyle = '#f2f2f2';
  ctx.fillRect(0, 0.55, C_MM, 0.78);
  ctx.fillRect(0, H_MM - 1.33, C_MM, 0.78);

  // Subtle chamfer groove immediately inside top & bottom rails
  ctx.fillStyle = '#181818';
  ctx.fillRect(0, 1.33, C_MM, 0.18);
  ctx.fillRect(0, H_MM - 1.51, C_MM, 0.18);

  const repeats = 4;
  const segMm = C_MM / repeats; // ~53.96 mm per repeat

  for (let i = 0; i < repeats; i++) {
    const x0 = i * segMm;

    // 3 crisp raised horizontal grip bars (≡) aligned cleanly with letter top/middle/bottom
    const barX = x0 + 1.9;
    const barW = 11.4;
    const barH = 1.02;
    const barYs = [2.10, 4.79, 7.48];
    ctx.fillStyle = '#ececec';
    for (const by of barYs) {
      ctx.beginPath();
      ctx.roundRect(barX, by, barW, barH, 0.36);
      ctx.fill();
    }

    // Raised clean geometric condensed `LIZZARD` lettering (double Z, true physical mm strokes!)
    const wordStartX = x0 + 15.6;
    const wordW = 36.6;
    const letterTop = 2.08;
    const letterH = 6.44;
    const letterBot = letterTop + letterH;
    const stroke = 0.80;

    ctx.save();
    ctx.strokeStyle = '#f6f6f6';
    ctx.fillStyle = '#f6f6f6';
    ctx.lineWidth = stroke;
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'miter';

    const drawLetter = (ch: string, lx: number, lw: number) => {
      const rx = lx + lw;
      const mx = lx + lw * 0.5;
      const my = letterTop + letterH * 0.5;
      const t = letterTop + stroke * 0.5;
      const b = letterBot - stroke * 0.5;

      switch (ch) {
        case 'L':
          ctx.fillRect(lx, letterTop, stroke, letterH);
          ctx.fillRect(lx, letterBot - stroke, lw, stroke);
          break;
        case 'I':
          ctx.fillRect(mx - stroke * 0.5, letterTop, stroke, letterH);
          break;
        case 'Z': {
          // Crisp miter-free geometric Z with open interior angles
          ctx.fillRect(lx, letterTop, lw, stroke);
          ctx.fillRect(lx, letterBot - stroke, lw, stroke);
          ctx.beginPath();
          ctx.moveTo(rx - stroke * 1.15, letterTop + stroke * 0.65);
          ctx.lineTo(rx, letterTop + stroke * 0.65);
          ctx.lineTo(lx + stroke * 1.15, letterBot - stroke * 0.65);
          ctx.lineTo(lx, letterBot - stroke * 0.65);
          ctx.closePath();
          ctx.fill();
          break;
        }
        case 'A': {
          // Exact geometric uppercase A with an unmistakable, crisp open triangular cutout above the crossbar
          const apexHalf = 0.48;
          const cbTop = letterTop + letterH * 0.63;
          const cbBot = cbTop + stroke * 0.96;
          const slope = (lw * 0.5 - apexHalf) / letterH;
          const legHoriz = stroke * Math.hypot(1, slope);

          const innerHalfAt = (y: number) =>
            Math.max(0, apexHalf + slope * (y - letterTop) - legHoriz);

          const apexInnerY = letterTop + Math.max(0.75, (legHoriz - apexHalf) / slope);
          const triHalfBase = innerHalfAt(cbTop);
          const legInnerBotHalf = innerHalfAt(letterBot);
          const cbBotHalf = innerHalfAt(cbBot);

          ctx.beginPath();
          // Outer A silhouette (clockwise)
          ctx.moveTo(lx, letterBot);
          ctx.lineTo(mx - apexHalf, letterTop);
          ctx.lineTo(mx + apexHalf, letterTop);
          ctx.lineTo(rx, letterBot);
          ctx.lineTo(mx + legInnerBotHalf, letterBot);
          ctx.lineTo(mx + cbBotHalf, cbBot);
          ctx.lineTo(mx - cbBotHalf, cbBot);
          ctx.lineTo(mx - legInnerBotHalf, letterBot);
          ctx.closePath();

          // Explicit open triangular cutout inside A (punched cleanly via evenodd fill rule!)
          ctx.moveTo(mx, apexInnerY);
          ctx.lineTo(mx - triHalfBase, cbTop);
          ctx.lineTo(mx + triHalfBase, cbTop);
          ctx.closePath();

          ctx.fill('evenodd');
          break;
        }
        case 'R': {
          const midBarY = letterTop + letterH * 0.53;
          const bowlRight = rx - stroke * 0.5;
          const stemX = lx + stroke * 0.5;
          ctx.beginPath();
          ctx.moveTo(stemX, letterBot);
          ctx.lineTo(stemX, t);
          ctx.lineTo(rx - lw * 0.34, t);
          ctx.quadraticCurveTo(bowlRight, t, bowlRight, letterTop + letterH * 0.27);
          ctx.quadraticCurveTo(bowlRight, midBarY, rx - lw * 0.34, midBarY);
          ctx.lineTo(stemX, midBarY);
          ctx.stroke();

          // Clean angled kick leg
          ctx.beginPath();
          ctx.moveTo(mx + 0.15, midBarY + stroke * 0.15);
          ctx.lineTo(rx - stroke * 0.35, letterBot);
          ctx.stroke();
          break;
        }
        case 'D': {
          const stemX = lx + stroke * 0.5;
          const bowlRight = rx - stroke * 0.5;
          ctx.beginPath();
          ctx.moveTo(stemX, t);
          ctx.lineTo(stemX, b);
          ctx.lineTo(rx - lw * 0.38, b);
          ctx.quadraticCurveTo(bowlRight, b, bowlRight, my);
          ctx.quadraticCurveTo(bowlRight, t, rx - lw * 0.38, t);
          ctx.closePath();
          ctx.stroke();
          break;
        }
      }
    };

    const letters: Array<{ ch: string; w: number }> = [
      { ch: 'L', w: 4.1 },
      { ch: 'I', w: 1.0 },
      { ch: 'Z', w: 4.6 },
      { ch: 'Z', w: 4.6 },
      { ch: 'A', w: 5.7 },
      { ch: 'R', w: 4.8 },
      { ch: 'D', w: 4.9 },
    ];
    const totalW = letters.reduce((s, l) => s + l.w, 0);
    const gap = (wordW - totalW) / (letters.length - 1);
    let cursor = wordStartX;
    for (const item of letters) {
      drawLetter(item.ch, cursor, item.w);
      cursor += item.w + gap;
    }
    ctx.restore();
  }

  ctx.restore();

  // Convert height canvas -> smoothly beveled clean molded silicone/polypropylene surface
  const rawPx = ctx.getImageData(0, 0, W, H).data;
  const baseH = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    baseH[i] = rawPx[i * 4] / 255;
  }

  const smoothH = blurHeightField(baseH, W, H, 2, true);
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = W;
  roughCanvas.height = H;
  const roughCtx = roughCanvas.getContext('2d')!;
  const roughImg = roughCtx.createImageData(W, H);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = W;
  bumpCanvas.height = H;
  const bumpCtx = bumpCanvas.getContext('2d')!;
  const bumpImg = bumpCtx.createImageData(W, H);

  for (let i = 0; i < W * H; i++) {
    const h = smoothH[i];
    const rough = Math.round((0.54 - h * 0.18) * 255);
    const bump = Math.round(h * 255);
    const p = i * 4;
    roughImg.data[p] = rough;
    roughImg.data[p + 1] = rough;
    roughImg.data[p + 2] = rough;
    roughImg.data[p + 3] = 255;

    bumpImg.data[p] = bump;
    bumpImg.data[p + 1] = bump;
    bumpImg.data[p + 2] = bump;
    bumpImg.data[p + 3] = 255;
  }

  roughCtx.putImageData(roughImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  const normalCanvas = heightFieldToNormalCanvas(smoothH, W, H, 2.6, true, false);
  const collarNormal = new THREE.CanvasTexture(normalCanvas);
  collarNormal.wrapS = THREE.RepeatWrapping;
  collarNormal.wrapT = THREE.ClampToEdgeWrapping;
  collarNormal.anisotropy = maxAnisotropy;

  const collarRoughness = new THREE.CanvasTexture(roughCanvas);
  collarRoughness.wrapS = THREE.RepeatWrapping;
  collarRoughness.wrapT = THREE.ClampToEdgeWrapping;
  collarRoughness.anisotropy = maxAnisotropy;

  const collarBump = new THREE.CanvasTexture(bumpCanvas);
  collarBump.wrapS = THREE.RepeatWrapping;
  collarBump.wrapT = THREE.ClampToEdgeWrapping;
  collarBump.anisotropy = maxAnisotropy;

  return { collarNormal, collarRoughness, collarBump };
}

/**
 * Generates realistic laser-etched / die-stamped circular underside markings for the recessed
 * stainless vacuum bottle base (center weld-cap ring, LIZZARD wordmark, curved spec typography).
 */
function buildUndersideBaseMaps(maxAnisotropy: number) {
  const S = 1024;
  const cx = S * 0.5;
  const cy = S * 0.5;

  const hCanvas = document.createElement('canvas');
  hCanvas.width = S;
  hCanvas.height = S;
  const hCtx = hCanvas.getContext('2d')!;
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, S, S);

  // Subtle concentric spun-steel lathe rings on the recessed underside base
  for (let r = 24; r < S * 0.49; r += 3) {
    const shade = 128 + Math.round(Math.sin(r * 0.65) * 3);
    hCtx.strokeStyle = `rgb(${shade},${shade},${shade})`;
    hCtx.lineWidth = 1.5;
    hCtx.beginPath();
    hCtx.arc(cx, cy, r, 0, Math.PI * 2);
    hCtx.stroke();
  }

  // Subtle etched overlay canvas (white = etched stainless-silver glint, dark = base coat)
  const etchCanvas = document.createElement('canvas');
  etchCanvas.width = S;
  etchCanvas.height = S;
  const eCtx = etchCanvas.getContext('2d')!;
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, S, S);

  const drawEtch = (fn: (ctx: CanvasRenderingContext2D) => void) => {
    // Slightly recessed in heightmap for micro-engraved normal bevel
    hCtx.save();
    hCtx.strokeStyle = '#565656';
    hCtx.fillStyle = '#565656';
    fn(hCtx);
    hCtx.restore();

    // Soft silver-gray laser-etched contrast mask
    eCtx.save();
    eCtx.strokeStyle = '#ffffff';
    eCtx.fillStyle = '#ffffff';
    fn(eCtx);
    eCtx.restore();
  };

  // Helper to draw crisp curved text around a circle
  const drawArcText = (
    ctx: CanvasRenderingContext2D,
    text: string,
    radius: number,
    centerAngle: number,
    stepRad: number,
    flipBottom: boolean
  ) => {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const totalSpan = (text.length - 1) * stepRad;
    for (let i = 0; i < text.length; i++) {
      const a = flipBottom
        ? centerAngle + totalSpan * 0.5 - i * stepRad
        : centerAngle - totalSpan * 0.5 + i * stepRad;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
      ctx.rotate(flipBottom ? a - Math.PI * 0.5 : a + Math.PI * 0.5);
      ctx.fillText(text[i], 0, 0);
      ctx.restore();
    }
    ctx.restore();
  };

  // Center vacuum-seal circular seam ring (characteristic of vacuum-insulated flasks)
  hCtx.save();
  hCtx.strokeStyle = '#484848';
  hCtx.lineWidth = 6;
  hCtx.beginPath();
  hCtx.arc(cx, cy, 88, 0, Math.PI * 2);
  hCtx.stroke();
  hCtx.strokeStyle = '#9a9a9a';
  hCtx.lineWidth = 3;
  hCtx.beginPath();
  hCtx.arc(cx, cy, 94, 0, Math.PI * 2);
  hCtx.stroke();
  hCtx.restore();

  // Outer fine etched technical ring
  drawEtch((ctx) => {
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 412, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 294, 0, Math.PI * 2);
    ctx.stroke();

    // Centered LIZZARD brand mark above vacuum seal dimple
    ctx.font = '700 54px "Inter", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('L I Z Z A R D', cx, cy - 178);

    // Subtle 1000ML / 32OZ capacity stamp below center ring
    ctx.font = '600 32px "Inter", system-ui, sans-serif';
    ctx.fillText('18/8 STAINLESS STEEL', cx, cy + 168);
    ctx.font = '500 24px "Inter", system-ui, sans-serif';
    ctx.fillText('BPA FREE  ·  HAND WASH ONLY', cx, cy + 214);

    // Upper & lower curved technical spec rings
    ctx.font = '600 26px "Inter", system-ui, sans-serif';
    drawArcText(ctx, 'DOUBLE WALL VACUUM INSULATED', 354, -Math.PI * 0.5, 0.072, false);
    drawArcText(ctx, 'HOT 12 HRS  ·  COLD 24 HRS', 354, Math.PI * 0.5, 0.074, true);
  });

  const hPx = hCtx.getImageData(0, 0, S, S).data;
  const hField = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) {
    hField[i] = hPx[i * 4] / 255;
  }
  const smoothH = blurHeightField(hField, S, S, 1, false);
  const normalCanvas = heightFieldToNormalCanvas(smoothH, S, S, 1.8, false, false);

  const ePx = eCtx.getImageData(0, 0, S, S).data;
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = S;
  roughCanvas.height = S;
  const roughCtx = roughCanvas.getContext('2d')!;
  const roughImg = roughCtx.createImageData(S, S);

  const colCanvas = document.createElement('canvas');
  colCanvas.width = S;
  colCanvas.height = S;
  const colCtx = colCanvas.getContext('2d')!;
  const colImg = colCtx.createImageData(S, S);

  for (let i = 0; i < S * S; i++) {
    const etch = ePx[i * 4] / 255;
    const p = i * 4;
    // Etched marks are slightly glossier/smoother (0.62) than the surrounding matte coating (0.96)
    const rByte = Math.round((0.96 - etch * 0.34) * 255);
    roughImg.data[p] = rByte;
    roughImg.data[p + 1] = rByte;
    roughImg.data[p + 2] = rByte;
    roughImg.data[p + 3] = 255;

    // Color map multiplies with bodyColor: neutral 1.0 (255) everywhere, subtle silvery lift on laser-etched marks via alpha-blended emissive/color tint
    // Here we encode a clean white-on-midtone mask (212 base, 255 etched) so etched lettering catches light subtly without looking painted white!
    const cByte = Math.round(218 + etch * 37);
    colImg.data[p] = cByte;
    colImg.data[p + 1] = cByte;
    colImg.data[p + 2] = cByte;
    colImg.data[p + 3] = 255;
  }

  roughCtx.putImageData(roughImg, 0, 0);
  colCtx.putImageData(colImg, 0, 0);

  const baseUndersideNormal = new THREE.CanvasTexture(normalCanvas);
  baseUndersideNormal.anisotropy = maxAnisotropy;

  const baseUndersideRoughness = new THREE.CanvasTexture(roughCanvas);
  baseUndersideRoughness.anisotropy = maxAnisotropy;

  const baseUndersideColor = new THREE.CanvasTexture(colCanvas);
  baseUndersideColor.colorSpace = THREE.SRGBColorSpace;
  baseUndersideColor.anisotropy = maxAnisotropy;

  return { baseUndersideNormal, baseUndersideRoughness, baseUndersideColor };
}

/** Soft radial studio contact shadow grounded directly under y = 0. */
function buildFloorShadowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.04, size / 2, size / 2, size * 0.48);
  g.addColorStop(0.0, 'rgba(0, 0, 0, 0.55)');
  g.addColorStop(0.32, 'rgba(0, 0, 0, 0.34)');
  g.addColorStop(0.62, 'rgba(0, 0, 0, 0.10)');
  g.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLizzardTextures(maxAnisotropy = 8): LizzardTextureBundle {
  const { powderNormal, powderRoughness } = buildPowdercoatTile(maxAnisotropy);
  const { powderCoatNormal, powderCoatRoughness } = buildPowderCoatMicroMaps(maxAnisotropy);
  const { steelBrushedNormal, steelBrushedRoughness } = buildBrushedStainlessSteelMaps(maxAnisotropy);
  const { bodyOrganicRoughness, capOrganicRoughness } = buildOrganicSheenMaps(maxAnisotropy);
  const { bodyEmblemNormal, bodyEmblemRoughness, bodyEmblemAo } = buildBodyEmblemMaps(maxAnisotropy);
  const { collarNormal, collarRoughness, collarBump } = buildCollarEmbossMaps(maxAnisotropy);
  const { baseUndersideNormal, baseUndersideRoughness, baseUndersideColor } =
    buildUndersideBaseMaps(maxAnisotropy);
  const floorShadow = buildFloorShadowTexture();

  return {
    powderNormal,
    powderRoughness,
    powderCoatNormal,
    powderCoatRoughness,
    steelBrushedNormal,
    steelBrushedRoughness,
    bodyOrganicRoughness,
    capOrganicRoughness,
    bodyEmblemNormal,
    bodyEmblemRoughness,
    bodyEmblemAo,
    collarNormal,
    collarRoughness,
    collarBump,
    baseUndersideNormal,
    baseUndersideRoughness,
    baseUndersideColor,
    floorShadow,
    dispose: () => {
      powderNormal.dispose();
      powderRoughness.dispose();
      powderCoatNormal.dispose();
      powderCoatRoughness.dispose();
      steelBrushedNormal.dispose();
      steelBrushedRoughness.dispose();
      bodyOrganicRoughness.dispose();
      capOrganicRoughness.dispose();
      bodyEmblemNormal.dispose();
      bodyEmblemRoughness.dispose();
      bodyEmblemAo.dispose();
      collarNormal.dispose();
      collarRoughness.dispose();
      collarBump.dispose();
      baseUndersideNormal.dispose();
      baseUndersideRoughness.dispose();
      baseUndersideColor.dispose();
      floorShadow.dispose();
    },
  };
}
