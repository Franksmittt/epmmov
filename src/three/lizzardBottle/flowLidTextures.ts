import * as THREE from 'three';
import { buildLogoSdfFromImage, LogoSdfField } from './lizzardLogoRelief';

export interface FlowLidTextureBundle {
  moldGrainNormal: THREE.CanvasTexture;
  moldGrainRoughness: THREE.CanvasTexture;
  brushedSteelNormal: THREE.CanvasTexture;
  brushedSteelRoughness: THREE.CanvasTexture;
  capDeckLogoNormal: THREE.CanvasTexture;
  capDeckLogoAo: THREE.CanvasTexture;
  a1StampNormal: THREE.CanvasTexture;
  updateCapDeckLogoFromImage: (img: HTMLImageElement, maxAnisotropy?: number) => void;
  dispose: () => void;
}

/** Deterministic PRNG for repeatable, clean procedural mold grain. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function heightFieldToNormal(
  height: Float32Array,
  width: number,
  heightPx: number,
  strength: number,
  wrap = true
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = heightPx;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(width, heightPx);
  const out = img.data;

  const sample = (x: number, y: number): number => {
    const xx = wrap ? ((x % width) + width) % width : Math.max(0, Math.min(width - 1, x));
    const yy = wrap ? ((y % heightPx) + heightPx) % heightPx : Math.max(0, Math.min(heightPx - 1, y));
    return height[yy * width + xx];
  };

  for (let y = 0; y < heightPx; y++) {
    for (let x = 0; x < width; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dX = tr + 2 * r + br - (tl + 2 * l + bl);
      const dY = bl + 2 * b + br - (tl + 2 * t + tr);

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

/**
 * Generates an ultra-smooth, silky satin injection-molded polypropylene micro-finish
 * (512×512 with 3-pass toroidal Gaussian smoothing — zero gritty/3D-printed noise!).
 */
function buildMoldGrainMaps(maxAnisotropy: number) {
  const S = 512;
  const rand = mulberry32(928609);
  let field = new Float32Array(S * S);

  for (let i = 0; i < S * S; i++) {
    field[i] = rand();
  }

  // 3-pass toroidal smooth filter eliminates harsh high-frequency pixel grit while keeping delicate satin sheen
  const tmp = new Float32Array(S * S);
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < S; y++) {
      const row = y * S;
      for (let x = 0; x < S; x++) {
        const xm2 = (x - 2 + S) % S;
        const xm1 = (x - 1 + S) % S;
        const xp1 = (x + 1) % S;
        const xp2 = (x + 2) % S;
        tmp[row + x] =
          field[row + xm2] * 0.06 +
          field[row + xm1] * 0.24 +
          field[row + x] * 0.40 +
          field[row + xp1] * 0.24 +
          field[row + xp2] * 0.06;
      }
    }
    const next = new Float32Array(S * S);
    for (let y = 0; y < S; y++) {
      const ym2 = ((y - 2 + S) % S) * S;
      const ym1 = ((y - 1 + S) % S) * S;
      const y0 = y * S;
      const yp1 = ((y + 1) % S) * S;
      const yp2 = ((y + 2) % S) * S;
      for (let x = 0; x < S; x++) {
        next[y0 + x] =
          tmp[ym2 + x] * 0.06 +
          tmp[ym1 + x] * 0.24 +
          tmp[y0 + x] * 0.40 +
          tmp[yp1 + x] * 0.24 +
          tmp[yp2 + x] * 0.06;
      }
    }
    field = next;
  }

  const normalCanvas = heightFieldToNormal(field, S, S, 0.14, true);
  const moldGrainNormal = new THREE.CanvasTexture(normalCanvas);
  moldGrainNormal.wrapS = THREE.RepeatWrapping;
  moldGrainNormal.wrapT = THREE.RepeatWrapping;
  moldGrainNormal.repeat.set(4, 4);
  moldGrainNormal.anisotropy = maxAnisotropy;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = S;
  rCanvas.height = S;
  const rCtx = rCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(S, S);
  for (let i = 0; i < S * S; i++) {
    // Ultra-subtle satin roughness micro-modulation [0.95 .. 1.0] (silky molded polypropylene)
    const v = Math.round((0.95 + field[i] * 0.05) * 255);
    const p = i * 4;
    rImg.data[p] = v;
    rImg.data[p + 1] = v;
    rImg.data[p + 2] = v;
    rImg.data[p + 3] = 255;
  }
  rCtx.putImageData(rImg, 0, 0);
  const moldGrainRoughness = new THREE.CanvasTexture(rCanvas);
  moldGrainRoughness.wrapS = THREE.RepeatWrapping;
  moldGrainRoughness.wrapT = THREE.RepeatWrapping;
  moldGrainRoughness.repeat.set(4, 4);
  moldGrainRoughness.anisotropy = maxAnisotropy;

  return { moldGrainNormal, moldGrainRoughness };
}

/**
 * Generates radial lathe-turned brushed stainless steel normal & roughness maps
 * matching the iconic circular stainless steel handle pivot buttons in `image_410d3747.png`.
 */
function buildBrushedSteelMaps(maxAnisotropy: number) {
  const S = 256;
  const cx = S * 0.5;
  const cy = S * 0.5;
  const rand = mulberry32(4103747);

  // Radial groove profile per radius bin
  const ringNoise = new Float32Array(S);
  for (let i = 0; i < S; i++) ringNoise[i] = rand();

  const height = new Float32Array(S * S);
  const rCanvas = document.createElement('canvas');
  rCanvas.width = S;
  rCanvas.height = S;
  const rCtx = rCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(S, S);

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const rIdx = Math.min(S - 1, Math.floor(dist * 1.6));
      const concentric = ringNoise[rIdx];
      // Subtle radial starburst anisotropic modulation (classic turned stainless disc look!)
      const starburst = Math.cos(angle * 2 - 0.55) * 0.5 + 0.5;
      const h = concentric * 0.72 + Math.sin(dist * 1.45) * 0.14 + 0.14;
      height[y * S + x] = h;

      const rough = Math.round((0.18 + concentric * 0.14 + starburst * 0.12) * 255);
      const p = (y * S + x) * 4;
      rImg.data[p] = rough;
      rImg.data[p + 1] = rough;
      rImg.data[p + 2] = rough;
      rImg.data[p + 3] = 255;
    }
  }
  rCtx.putImageData(rImg, 0, 0);

  const nCanvas = heightFieldToNormal(height, S, S, 0.9, false);
  const brushedSteelNormal = new THREE.CanvasTexture(nCanvas);
  brushedSteelNormal.anisotropy = maxAnisotropy;

  const brushedSteelRoughness = new THREE.CanvasTexture(rCanvas);
  brushedSteelRoughness.anisotropy = maxAnisotropy;

  return { brushedSteelNormal, brushedSteelRoughness };
}

/**
 * Generates the tiny molded "A-1" cavity mark inside the circular underside vent-seal boss
 * visible in `image_7c4980b9.png` when the Flow Lid cap is flipped open.
 */
function buildA1StampNormal(maxAnisotropy: number): THREE.CanvasTexture {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, S, S);

  // Circular recessed mold ejector ring
  ctx.strokeStyle = '#3c3c3c';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(S * 0.5, S * 0.5, S * 0.36, 0, Math.PI * 2);
  ctx.stroke();

  // Molded "A-1" mark (oriented upside-down when cap flips open 170° just like `image_7c4980b9.png`)
  ctx.save();
  ctx.translate(S * 0.5, S * 0.5);
  ctx.rotate(Math.PI);
  ctx.fillStyle = '#dcdcdc';
  ctx.font = '700 66px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('A-1', 0, 4);
  ctx.restore();

  const px = ctx.getImageData(0, 0, S, S).data;
  const h = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) h[i] = px[i * 4] / 255;

  const normalCanvas = heightFieldToNormal(h, S, S, 1.5, false);
  const tex = new THREE.CanvasTexture(normalCanvas);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/** Draws neutral cap deck relief textures, later upgraded with exact Lizzard logo SDF! */
function paintLogoDeckTextures(
  normalCanvas: HTMLCanvasElement,
  aoCanvas: HTMLCanvasElement,
  field: LogoSdfField | null
) {
  const S = normalCanvas.width;
  const h = new Float32Array(S * S);
  const rand = mulberry32(192837);

  // Silky satin flat field across top cap deck (zero gritty speckle noise)
  for (let i = 0; i < S * S; i++) {
    h[i] = 0.5 + (rand() - 0.5) * 0.006;
  }

  const aoCtx = aoCanvas.getContext('2d')!;
  const aoImg = aoCtx.createImageData(S, S);
  aoImg.data.fill(255);

  if (field) {
    const fSize = field.size;
    const sdf = field.sdf;
    for (let y = 0; y < S; y++) {
      const v = y / (S - 1);
      for (let x = 0; x < S; x++) {
        const u = x / (S - 1);
        const fx = u * (fSize - 1);
        const fy = v * (fSize - 1);
        const x0 = Math.floor(fx);
        const y0 = Math.floor(fy);
        const x1 = Math.min(fSize - 1, x0 + 1);
        const y1 = Math.min(fSize - 1, y0 + 1);
        const tx = fx - x0;
        const ty = fy - y0;
        const a = sdf[y0 * fSize + x0] * (1 - tx) + sdf[y0 * fSize + x1] * tx;
        const b = sdf[y1 * fSize + x0] * (1 - tx) + sdf[y1 * fSize + x1] * tx;
        const dPx = a * (1 - ty) + b * ty;

        // Flow Lid top cap logo is crisply debossed/molded:
        // Positive SDF = shield field (slightly recessed satin floor), negative inside lizard cutout = raised island!
        // Look at `image_928d6a09.png` & `image_6f6fe9c1.png`: outer shield contour is crisply engraved,
        // inner curled lizard silhouette sits recessed dark & glossy-sharp against matte cap deck!
        const t = Math.max(0, Math.min(1, (dPx + 2.2) / 4.4));
        const smooth = t * t * (3 - 2 * t);
        // Subtle raised bevel rim right at the shield transition, recessed interior
        const edgeRim = Math.exp(-Math.pow((dPx + 0.4) / 2.2, 2)) * 0.14;
        h[y * S + x] = h[y * S + x] - smooth * 0.34 + edgeRim;

        const p = (y * S + x) * 4;
        const ao = Math.round(255 - smooth * 52 - edgeRim * 80);
        aoImg.data[p] = ao;
        aoImg.data[p + 1] = ao;
        aoImg.data[p + 2] = ao;
        aoImg.data[p + 3] = 255;
      }
    }
  }

  aoCtx.putImageData(aoImg, 0, 0);
  const nCanvas = heightFieldToNormal(h, S, S, 2.35, false);
  const nCtx = normalCanvas.getContext('2d')!;
  nCtx.clearRect(0, 0, S, S);
  nCtx.drawImage(nCanvas, 0, 0);
}

export function createFlowLidTextures(maxAnisotropy = 8): FlowLidTextureBundle {
  const { moldGrainNormal, moldGrainRoughness } = buildMoldGrainMaps(maxAnisotropy);
  const { brushedSteelNormal, brushedSteelRoughness } = buildBrushedSteelMaps(maxAnisotropy);
  const a1StampNormal = buildA1StampNormal(maxAnisotropy);

  const logoSize = 512;
  const logoNormalCanvas = document.createElement('canvas');
  logoNormalCanvas.width = logoSize;
  logoNormalCanvas.height = logoSize;
  const logoAoCanvas = document.createElement('canvas');
  logoAoCanvas.width = logoSize;
  logoAoCanvas.height = logoSize;

  paintLogoDeckTextures(logoNormalCanvas, logoAoCanvas, null);

  const capDeckLogoNormal = new THREE.CanvasTexture(logoNormalCanvas);
  capDeckLogoNormal.anisotropy = maxAnisotropy;

  const capDeckLogoAo = new THREE.CanvasTexture(logoAoCanvas);
  capDeckLogoAo.anisotropy = maxAnisotropy;

  const updateCapDeckLogoFromImage = (img: HTMLImageElement, aniso = maxAnisotropy) => {
    const field = buildLogoSdfFromImage(img, 256);
    paintLogoDeckTextures(logoNormalCanvas, logoAoCanvas, field);
    capDeckLogoNormal.anisotropy = aniso;
    capDeckLogoNormal.needsUpdate = true;
    capDeckLogoAo.anisotropy = aniso;
    capDeckLogoAo.needsUpdate = true;
  };

  return {
    moldGrainNormal,
    moldGrainRoughness,
    brushedSteelNormal,
    brushedSteelRoughness,
    capDeckLogoNormal,
    capDeckLogoAo,
    a1StampNormal,
    updateCapDeckLogoFromImage,
    dispose: () => {
      moldGrainNormal.dispose();
      moldGrainRoughness.dispose();
      brushedSteelNormal.dispose();
      brushedSteelRoughness.dispose();
      capDeckLogoNormal.dispose();
      capDeckLogoAo.dispose();
      a1StampNormal.dispose();
    },
  };
}
