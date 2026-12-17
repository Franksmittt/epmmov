import * as THREE from 'three';

export const LIZZARD_LOGO_IMAGE_URL = '/assets/aistudio/image_51d315a6.png';

export interface LogoSdfField {
  size: number;
  /** Signed Euclidean distance in pixels: > 0 inside raised shield, < 0 outside / inside curled lizard cutout */
  sdf: Float32Array;
}

/**
 * 1D squared Euclidean Distance Transform (Felzenszwalb & Huttenlocher exact O(n) algorithm).
 */
function edt1d(
  f: Float32Array,
  n: number,
  d: Float32Array,
  v: Int32Array,
  z: Float32Array
): void {
  let k = 0;
  v[0] = 0;
  z[0] = -1e20;
  z[1] = 1e20;

  for (let q = 1; q < n; q++) {
    let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) {
      k--;
      s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    }
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = 1e20;
  }

  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    const dx = q - v[k];
    d[q] = dx * dx + f[v[k]];
  }
}

/**
 * 2D exact Euclidean Distance Transform over a binary mask (returns Euclidean distance to nearest 0-cell).
 */
function edt2d(binaryMask: Uint8Array, width: number, height: number): Float32Array {
  const INF = 1e12;
  const grid = new Float32Array(width * height);
  for (let i = 0; i < width * height; i++) {
    grid[i] = binaryMask[i] ? INF : 0;
  }

  const maxDim = Math.max(width, height);
  const f = new Float32Array(maxDim);
  const d = new Float32Array(maxDim);
  const v = new Int32Array(maxDim);
  const z = new Float32Array(maxDim + 1);

  // Columns
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) f[y] = grid[y * width + x];
    edt1d(f, height, d, v, z);
    for (let y = 0; y < height; y++) grid[y * width + x] = d[y];
  }

  // Rows
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) f[x] = grid[row + x];
    edt1d(f, width, d, v, z);
    for (let x = 0; x < width; x++) grid[row + x] = Math.sqrt(d[x]);
  }

  return grid;
}

/**
 * Extracts a pixel-exact Signed Distance Field directly from the official Lizzard logo image
 * (`/assets/aistudio/image_51d315a6.png`).
 * Positive SDF = solid raised shield pad; Negative SDF = outer bottle surface & recessed curled lizard cutout.
 */
export function buildLogoSdfFromImage(img: HTMLImageElement, gridSize = 256): LogoSdfField {
  // 1. Sample raw image pixels to auto-crop tight to the logo silhouette
  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = img.naturalWidth || img.width;
  srcCanvas.height = img.naturalHeight || img.height;
  const srcCtx = srcCanvas.getContext('2d')!;
  srcCtx.fillStyle = '#ffffff';
  srcCtx.fillRect(0, 0, srcCanvas.width, srcCanvas.height);
  srcCtx.drawImage(img, 0, 0);
  const srcPx = srcCtx.getImageData(0, 0, srcCanvas.width, srcCanvas.height).data;

  let minX = srcCanvas.width;
  let minY = srcCanvas.height;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < srcCanvas.height; y++) {
    for (let x = 0; x < srcCanvas.width; x++) {
      const idx = (y * srcCanvas.width + x) * 4;
      const luma = 0.299 * srcPx[idx] + 0.587 * srcPx[idx + 1] + 0.114 * srcPx[idx + 2];
      if (luma < 210) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const cropW = Math.max(1, maxX - minX + 1);
  const cropH = Math.max(1, maxY - minY + 1);

  // 2. Render cropped logo centered into a padded square grid (so outer bevel never clips!)
  const pad = Math.round(gridSize * 0.10);
  const avail = gridSize - pad * 2;
  const scale = Math.min(avail / cropW, avail / cropH);
  const drawW = cropW * scale;
  const drawH = cropH * scale;
  const drawX = (gridSize - drawW) * 0.5;
  const drawY = (gridSize - drawH) * 0.5;

  const canvas = document.createElement('canvas');
  canvas.width = gridSize;
  canvas.height = gridSize;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, gridSize, gridSize);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(srcCanvas, minX, minY, cropW, cropH, drawX, drawY, drawW, drawH);

  const px = ctx.getImageData(0, 0, gridSize, gridSize).data;
  const insideMask = new Uint8Array(gridSize * gridSize);
  const outsideMask = new Uint8Array(gridSize * gridSize);
  const coverage = new Float32Array(gridSize * gridSize);

  for (let i = 0; i < gridSize * gridSize; i++) {
    const p = i * 4;
    const luma = 0.299 * px[p] + 0.587 * px[p + 1] + 0.114 * px[p + 2];
    // Continuous edge coverage [0..1] for sub-pixel anti-aliased SDF precision
    const cov = Math.max(0, Math.min(1, (225 - luma) / (225 - 125)));
    coverage[i] = cov;
    if (cov >= 0.5) {
      insideMask[i] = 1;
    } else {
      outsideMask[i] = 1;
    }
  }

  const distInside = edt2d(insideMask, gridSize, gridSize);
  const distOutside = edt2d(outsideMask, gridSize, gridSize);
  const sdf = new Float32Array(gridSize * gridSize);

  for (let i = 0; i < gridSize * gridSize; i++) {
    // Sub-pixel edge refinement using anti-aliased coverage
    const rawSdf = distInside[i] - distOutside[i];
    const subpixel = (coverage[i] - 0.5);
    sdf[i] = rawSdf + subpixel;
  }

  return { size: gridSize, sdf };
}

/** Bilinearly samples the SDF field at normalized coordinates (u, v) in [0..1]. */
function sampleSdf(field: LogoSdfField, u: number, v: number): number {
  const { size, sdf } = field;
  const fx = Math.max(0, Math.min(size - 1.001, u * (size - 1)));
  const fy = Math.max(0, Math.min(size - 1.001, v * (size - 1)));
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;
  const row0 = y0 * size;
  const row1 = (y0 + 1) * size;
  const a = sdf[row0 + x0] * (1 - tx) + sdf[row0 + x0 + 1] * tx;
  const b = sdf[row1 + x0] * (1 - tx) + sdf[row1 + x0 + 1] * tx;
  return a * (1 - ty) + b * ty;
}

/**
 * Smooth metallic die-embossed elevation profile matching the macro photograph (`image_6290ad05.png`):
 * - Dips cleanly slightly below bottle surface (-0.0028) outside the logo so there is ZERO Z-fighting & ZERO seam!
 * - Smooth rounded metallic shoulder bevel rising across [-2.2px .. +3.2px] up to +0.0155R relief height!
 * - Gently crowned flat top plateau so grazing studio lights roll cleanly across the embossed shield face!
 */
function sdfToEmbossedHeight(dPx: number, reliefHeight: number): number {
  const bevelMin = -2.2;
  const bevelMax = 3.4;
  if (dPx <= bevelMin) return -0.0028;
  if (dPx >= bevelMax) {
    // Very subtle dome crown (+6% of relief height) across wide interior shield plateau
    const crownT = Math.min(1, (dPx - bevelMax) / 26.0);
    return reliefHeight + reliefHeight * 0.08 * (1 - (1 - crownT) * (1 - crownT));
  }
  // Smooth S-curve rounded bevel shoulder
  const t = (dPx - bevelMin) / (bevelMax - bevelMin);
  // Quarter-ellipse + smoothstep hybrid gives a crisp vertical lower cheek & soft rounded top shoulder
  const s = t * t * (3 - 2 * t);
  const rounded = Math.sqrt(Math.max(0, 1 - (1 - s) * (1 - s))) * 0.45 + s * 0.55;
  return -0.0028 + (reliefHeight + 0.0028) * rounded;
}

export interface CurvedReliefOptions {
  /** Cylinder radius of the main bottle wall (1.0) */
  radius: number;
  /** Center Y height of the logo on the bottle */
  centerY: number;
  /** Physical width along circumference (radians when radius=1) — matches full logo including 10% pad */
  arcWidth: number;
  /** Physical vertical height including 10% pad */
  height: number;
  /** Peak outward embossed relief height above cylinder wall */
  reliefHeight: number;
  /** Subdivision resolution across the logo patch */
  segments?: number;
}

/**
 * Constructs a REAL 3D physical curved embossed shield mesh directly from the pixel-exact Lizzard logo SDF,
 * wrapped mathematically onto the bottle's cylindrical surface at `+Z` front and trimmed strictly to the raised
 * relief + its bevel skirt (zero outer rectangle, zero Z-fighting, razor-sharp lizard head & tail geometry!).
 */
export function createCurvedLogoReliefGeometry(
  field: LogoSdfField,
  opts: CurvedReliefOptions
): THREE.BufferGeometry {
  const segs = opts.segments ?? 220;
  const cols = segs + 1;
  const rows = segs + 1;

  const heights = new Float32Array(cols * rows);
  const positions = new Float32Array(cols * rows * 3);
  const uvs = new Float32Array(cols * rows * 2);

  for (let iy = 0; iy < rows; iy++) {
    const v = iy / segs; // 0 = top of image, 1 = bottom of image
    const y = opts.centerY + (0.5 - v) * opts.height;

    for (let ix = 0; ix < cols; ix++) {
      const u = ix / segs; // 0 = left of image, 1 = right of image
      const theta = (u - 0.5) * opts.arcWidth; // 0 = +Z front, +theta = +X right
      const dPx = sampleSdf(field, u, v);
      const h = sdfToEmbossedHeight(dPx, opts.reliefHeight);
      const r = opts.radius + h;

      const idx = iy * cols + ix;
      heights[idx] = h;
      positions[idx * 3] = r * Math.sin(theta);
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = r * Math.cos(theta);
      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = 1 - v;
    }
  }

  // Emit ONLY triangles belonging to the raised embossed shield + bevel skirt (prune flat outer wall!)
  const keepIndices: number[] = [];
  const threshold = -0.0024;
  for (let iy = 0; iy < segs; iy++) {
    for (let ix = 0; ix < segs; ix++) {
      const a = iy * cols + ix;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;

      if (heights[a] > threshold || heights[b] > threshold || heights[c] > threshold) {
        // Counter-clockwise winding facing outward (+Z)
        keepIndices.push(a, c, b);
      }
      if (heights[b] > threshold || heights[c] > threshold || heights[d] > threshold) {
        keepIndices.push(b, c, d);
      }
    }
  }

  // Compact vertex buffer so GPU only stores the active embossed shield vertices
  const remap = new Int32Array(cols * rows).fill(-1);
  const compactPos: number[] = [];
  const compactUv: number[] = [];
  const finalIndices: number[] = [];

  for (let i = 0; i < keepIndices.length; i++) {
    const oldIdx = keepIndices[i];
    let newIdx = remap[oldIdx];
    if (newIdx === -1) {
      newIdx = compactPos.length / 3;
      remap[oldIdx] = newIdx;
      compactPos.push(
        positions[oldIdx * 3],
        positions[oldIdx * 3 + 1],
        positions[oldIdx * 3 + 2]
      );
      compactUv.push(uvs[oldIdx * 2], uvs[oldIdx * 2 + 1]);
    }
    finalIndices.push(newIdx);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(compactPos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(compactUv, 2));
  geo.setIndex(finalIndices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a subtle ambient-occlusion crease map stamped onto the smooth bottle cylinder wall
 * right along the recessed perimeter of the embossed shield & curled lizard cutout so the
 * 3D embossed relief seats deeply into the smooth satin bottle wall just like `image_6290ad05.png`!
 */
export function createLogoCreaseAoTexture(
  field: LogoSdfField,
  opts: {
    cylBottomY: number;
    cylTopY: number;
    centerY: number;
    arcWidth: number;
    height: number;
  },
  maxAnisotropy = 8
): THREE.CanvasTexture {
  const W = 2048;
  const H = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const imgData = ctx.createImageData(W, H);
  const data = imgData.data;

  // Fill completely white (1.0 = no occlusion anywhere outside the logo footprint)
  data.fill(255);

  const cylH = opts.cylTopY - opts.cylBottomY;
  // Bottle wall cylinder is rotated -90° around Y so u = 0.25 faces +Z front!
  const uCenter = 0.25;
  const uSpan = opts.arcWidth / (Math.PI * 2);
  const vTop = 1 - (opts.centerY + opts.height * 0.5 - opts.cylBottomY) / cylH;
  const vBot = 1 - (opts.centerY - opts.height * 0.5 - opts.cylBottomY) / cylH;

  const pxStartX = Math.max(0, Math.floor((uCenter - uSpan * 0.5) * W) - 4);
  const pxEndX = Math.min(W - 1, Math.ceil((uCenter + uSpan * 0.5) * W) + 4);
  const pxStartY = Math.max(0, Math.floor(vTop * H) - 4);
  const pxEndY = Math.min(H - 1, Math.ceil(vBot * H) + 4);

  for (let py = pxStartY; py <= pxEndY; py++) {
    const vNorm = py / H;
    const logoV = (vNorm - vTop) / (vBot - vTop);
    if (logoV < 0 || logoV > 1) continue;

    for (let px = pxStartX; px <= pxEndX; px++) {
      const uNorm = px / W;
      const logoU = (uNorm - (uCenter - uSpan * 0.5)) / uSpan;
      if (logoU < 0 || logoU > 1) continue;

      const dPx = sampleSdf(field, logoU, logoV);
      // Crisp micro-AO crease along the outer wall immediately bordering the raised bevel (-7px .. +1px)
      if (dPx < 1.5 && dPx > -8.0) {
        const distFromRim = Math.abs(dPx + 1.8);
        const aoStrength = Math.max(0, 1 - distFromRim / 5.5);
        const aoVal = Math.round(255 - aoStrength * aoStrength * 110);
        const p = (py * W + px) * 4;
        data[p] = aoVal;
        data[p + 1] = aoVal;
        data[p + 2] = aoVal;
        data[p + 3] = 255;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/** Loads the official Lizzard logo image cleanly as a Promise. */
export function loadLizzardLogoImage(): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = LIZZARD_LOGO_IMAGE_URL;
  });
}
