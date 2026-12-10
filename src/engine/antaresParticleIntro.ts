import * as THREE from 'three';

// ── HELLA Antares 9" — 3-in-1 WebGL Silk Particle-to-Product Morph Engine ──
// Merges all 3 analyzed particle mechanics into one GPU-accelerated GLSL system:
//   • Video 1 (Terrain Waves): Structured 228×228 (51,984 pts) orthogonal UV grid
//     with multi-octave 3D Simplex fBm ridges + invisible black depth-occluder mesh
//     for velvet-black shadow valleys and luminous foreshortened crests.
//   • Video 2 (Silk Torus Ring): Head-on circular ribbon lattice deformed by
//     divergence-free 3D Curl Noise + traveling angular C-arc dissolve sweep & micro-dust.
//   • Video 3 (Elastic Core + Shedding Tendrils): Image-sampled 3D topographic target
//     cloud (pixel-registered 1:1 to antares-cover-front.png via Sobel edge + luminance
//     weighting) with staged spring crystallization and gently detaching silk tendrils.

const GRID_SIDE = 228;
const POINT_COUNT = GRID_SIDE * GRID_SIDE; // 51,984 crisp monochrome points
const CAMERA_FOV_DEG = 36;
const CAMERA_LOCK_Z = 5.4;
const LAMP_SIZE_RATIO = 0.72; // Matches hellaAntaresRenderer.ts: lampSize = minDim * 0.72
const LAMP_CENTER_Y_NORM = 0.485; // Matches hellaAntaresRenderer.ts: lampY = height * 0.485

// Deterministic PRNG for zero-flicker repeatability across scrubs & exports
function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp((x - e0) / Math.max(1e-6, e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// Software-WebGL probe (per Three.js skill guidelines)
let cachedSoftwareGl: boolean | null = null;
function detectSoftwareGl(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') return false;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = false;
    return false;
  }
}

// ── Shared 3D Simplex Noise + Divergence-Free Curl Noise GLSL Chunk ──
const NOISE_GLSL = /* glsl */ `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289(i);
  vec4 p = permute(permute(permute(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

// 3-octave Terrain fBm matching Video 1's liquid chalk topography
float terrainFbm(vec2 p, float t) {
  float h = 0.0;
  h += 0.54 * snoise(vec3(p * 0.85, t * 0.42));
  h += 0.28 * snoise(vec3(p * 1.85 + vec2(3.1, -1.7), t * 0.56 + 4.2));
  h += 0.14 * snoise(vec3(p * 3.70 + vec2(-2.4, 5.2), t * 0.75 + 9.1));
  return h;
}

// Fast 3D Curl-like vector field (3 offset simplex channels) for silky coherent ribbon folds
vec3 silkCurl(vec3 p) {
  float e = 0.15;
  float n1 = snoise(p + vec3(0.0, e, 0.0)) - snoise(p - vec3(0.0, e, 0.0));
  float n2 = snoise(p + vec3(0.0, 0.0, e)) - snoise(p - vec3(0.0, 0.0, e));
  float n3 = snoise(p + vec3(e, 0.0, 0.0)) - snoise(p - vec3(e, 0.0, 0.0));
  float a = snoise(p + vec3(11.3, 4.7, 2.1));
  float b = snoise(p + vec3(-5.2, 13.8, -7.4));
  float c = snoise(p + vec3(7.9, -9.1, 15.6));
  return vec3(n1 - n2 + a * 0.45, n2 - n3 + b * 0.45, n3 - n1 + c * 0.45);
}
`;

// ── Invisible Depth-Occluder Shader for Video 1 Terrain Shadow Valleys ──
const OCCLUDER_VERT = /* glsl */ `
uniform float uTime;
uniform float uScaleX;
uniform float uScaleZ;
uniform float uHeightScale;
uniform float uOffsetY;
${NOISE_GLSL}
void main() {
  vec2 gridUv = uv;
  float gx = (gridUv.x - 0.5) * uScaleX;
  float gz = (gridUv.y - 0.5) * uScaleZ;
  float h = terrainFbm(vec2(gx * 0.72, gz * 0.72 + uTime * 0.22), uTime);
  // Offset slightly below the particle dots so dots on front-facing ridges pass depth test,
  // while dots on hidden back-slopes are cleanly occluded into velvety black valleys!
  vec3 pos = vec3(gx, h * uHeightScale + uOffsetY - 0.045, gz);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`;

const OCCLUDER_FRAG = /* glsl */ `
void main() {
  gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
}
`;

// ── Unified 3-in-1 Silk Particle Vertex Shader ──
const PARTICLE_VERT = /* glsl */ `
attribute vec2 aGridUv;        // Structured (u, v) in [0, 1]^2
attribute vec3 aTargetPos;     // Normalized product coords: x,y in [-0.5, 0.5], z in [-0.2, 0.25]
attribute vec4 aTargetMeta;    // x=featureTier (0..1), y=luminance (0..1), z=edgeStrength (0..1), w=seed (0..1)

uniform float uTime;
uniform float uPhaseTerrainToRing;   // 0 -> 1 (Video 1 terrain morphs into Video 2 silk ring)
uniform float uPhaseRingToProduct;   // 0 -> 1 (Video 2 silk ring crystallizes into HELLA Antares)
uniform float uSweepAngle;           // Video 2 traveling C-arc dissolve angle
uniform float uArcDissolveStrength;  // Video 2 C-arc opening intensity (0..1)
uniform float uIgnitionWave;         // 0..1.4 radial optical sweep from ^ chevron apex
uniform float uLampWorldSize;        // Exact pixel-registered world width/height of lamp at lock Z
uniform float uLampCenterY;          // Exact world Y offset matching lampY = height * 0.485
uniform float uTurbulenceScale;      // Live Inspector multiplier (default 1.0)
uniform float uPointSizeBase;        // Crisp 1.2–1.9px dot scaling for current viewport DPR

varying float vAlpha;
varying float vBrightness;
varying float vSpark;

${NOISE_GLSL}

void main() {
  float u = aGridUv.x;
  float v = aGridUv.y;
  float feat = aTargetMeta.x;
  float lum = aTargetMeta.y;
  float edge = aTargetMeta.z;
  float seed = aTargetMeta.w;

  // -------------------------------------------------------------------------
  // STAGE 1: VIDEO 1 — STRUCTURED TERRAIN WAVE HEIGHTFIELD + VIDEO 3 WISPS
  // -------------------------------------------------------------------------
  float tScaleX = uLampWorldSize * 2.35;
  float tScaleZ = uLampWorldSize * 2.55;
  float gx = (u - 0.5) * tScaleX;
  float gz = (v - 0.5) * tScaleZ;
  float tH = terrainFbm(vec2(gx * 0.72, gz * 0.72 + uTime * 0.22), uTime);
  vec3 terrainPos = vec3(gx, tH * (uLampWorldSize * 0.34) - uLampWorldSize * 0.14, gz);

  // Subtle Video 3 upward silk tendrils lifting off the tallest wave peaks
  float isTendril = step(0.915, seed);
  vec3 tCurl = silkCurl(terrainPos * 0.95 + vec3(0.0, -uTime * 0.35, uTime * 0.2));
  terrainPos += isTendril * tCurl * (uLampWorldSize * 0.12) * uTurbulenceScale;

  // Peak/ridge luminance shading (valleys drop dark like Video 1)
  float terrainLit = smoothstep(-0.32, 0.52, tH);
  float terrainAlpha = mix(0.06, 0.78, terrainLit);

  // -------------------------------------------------------------------------
  // STAGE 2: VIDEO 2 — HEAD-ON TOROIDAL SILK VORTEX RING + C-ARC SWEEP
  // -------------------------------------------------------------------------
  float theta = u * 6.283185307 + uTime * 0.32;
  float phi = (v - 0.5) * 6.283185307;
  float majorR = uLampWorldSize * 0.415;
  float tubeR = uLampWorldSize * (0.065 + 0.048 * sin(theta * 2.0 - uTime * 1.1));

  // Torus ribbon centered directly on the HELLA Antares 9" optical axis
  float radial = majorR + cos(phi) * tubeR;
  vec3 ringBase = vec3(
    cos(theta) * radial,
    sin(theta) * radial + uLampCenterY,
    sin(phi) * tubeR * 1.65
  );

  // Multi-octave curl silk folding (creates Video 2's caustic bright folded creases)
  vec3 foldNoise = silkCurl(ringBase * 1.55 + vec3(uTime * 0.28, -uTime * 0.22, uTime * 0.35));
  float ribbonAmp = uLampWorldSize * 0.105 * uTurbulenceScale;
  // Slightly wider wispy micro-dust scatter on outer 15% of points
  float dustScatter = smoothstep(0.78, 1.0, seed);
  vec3 ringPos = ringBase + foldNoise * ribbonAmp * (1.0 + dustScatter * 1.35);

  // Traveling angular C-arc dissolve wave (matches Video 2's 5.5s–7.7s opening sweep)
  float angDiff = atan(sin(theta - uSweepAngle), cos(theta - uSweepAngle));
  float arcOpen = smoothstep(0.35, 1.45, abs(angDiff));
  float arcMask = mix(1.0, arcOpen, uArcDissolveStrength);
  // Erode the dissolved gap outward into delicate drifting stardust
  float gapErode = (1.0 - arcMask);
  ringPos += normalize(vec3(cos(theta), sin(theta), 0.25)) * gapErode * uLampWorldSize * (0.18 + seed * 0.22);
  ringPos += foldNoise * gapErode * uLampWorldSize * 0.14;

  // Caustic brightness boost where silk ribbon twists sharply along view-Z
  float foldCaustic = smoothstep(0.15, 0.85, abs(foldNoise.z) + abs(cos(phi)) * 0.45);
  float ringAlpha = mix(0.16, 0.62, foldCaustic) * mix(0.12, 1.0, arcMask);
  ringAlpha *= mix(1.0, 0.55, dustScatter);

  // -------------------------------------------------------------------------
  // STAGE 3: VIDEO 3 + PRODUCT — ELASTIC CRYSTALLIZATION ONTO HELLA ANTARES 9"
  // -------------------------------------------------------------------------
  // Keep sculpted 3D topographic depth during the 3/4 parallax approach, then
  // gently perspective-compensate as the camera locks dead-on for 1:1 PNG alignment!
  float zRelief = aTargetPos.z * uLampWorldSize;
  float perspScale = mix(1.0, (5.4 - zRelief) / 5.4, smoothstep(0.55, 1.0, uPhaseRingToProduct));
  vec3 productTarget = vec3(
    aTargetPos.x * uLampWorldSize * perspScale,
    (aTargetPos.y * uLampWorldSize + uLampCenterY) * perspScale,
    zRelief
  );

  // Staged spring lock-in (outer bezel & bracket first -> ^ chevron & HELLA logo -> dome fill)
  float stageDelay = mix(0.26, 0.0, clamp(edge * 0.8 + feat * 0.55, 0.0, 1.0));
  stageDelay += (seed - 0.5) * 0.12;
  float lockT = smoothstep(stageDelay, clamp(stageDelay + 0.68, 0.01, 1.0), uPhaseRingToProduct);
  // Smooth easeOutQuart spring settle
  float invLock = 1.0 - lockT;
  float springLock = 1.0 - invLock * invLock * invLock * invLock;

  // Residual Video 3 magnetic curl turbulence that decays cleanly to 0 on lock
  float residualAmp = (1.0 - springLock) * uLampWorldSize * 0.16 * uTurbulenceScale;
  vec3 prodCurl = silkCurl(productTarget * 1.9 + vec3(uTime * 0.32, uTime * 0.26, -uTime * 0.24));
  vec3 productPos = productTarget + prodCurl * residualAmp;

  // Video 3 trailing silk tendrils: outer 7% peel gently upward during materialization
  float tendrilLift = isTendril * smoothstep(0.65, 1.0, uPhaseRingToProduct) * smoothstep(0.0, 0.9, uIgnitionWave);
  productPos += vec3(prodCurl.x * 0.14, 0.16 + abs(prodCurl.y) * 0.22, prodCurl.z * 0.12) * uLampWorldSize * tendrilLift;

  // -------------------------------------------------------------------------
  // UNIFIED BLEND ACROSS ALL 3 STATES
  // -------------------------------------------------------------------------
  // Stagger terrain->ring transition radially so it folds like a living wave rather than a rigid lerp
  float radialDist = length(aGridUv - vec2(0.5)) * 1.414;
  float t2rLocal = smoothstep(radialDist * 0.28, radialDist * 0.28 + 0.72, uPhaseTerrainToRing);
  float t2rSmooth = t2rLocal * t2rLocal * (3.0 - 2.0 * t2rLocal);

  vec3 pos12 = mix(terrainPos, ringPos, t2rSmooth);
  // Subtle vortex swirl arc during terrain->ring gather
  float swirlLift = sin(t2rSmooth * 3.14159265);
  float swAng = swirlLift * 0.55 * (1.0 - radialDist * 0.5);
  float cs = cos(swAng);
  float sn = sin(swAng);
  pos12.xy = vec2(pos12.x * cs - pos12.y * sn, pos12.x * sn + pos12.y * cs);

  vec3 finalPos = mix(pos12, productPos, springLock);

  // -------------------------------------------------------------------------
  // PHASE 4: RADIAL OPTICAL IGNITION SWEEP FROM ^ CHEVRON APEX (0.0, +0.16)
  // -------------------------------------------------------------------------
  vec2 apexLocal = vec2(0.0, 0.165);
  float distFromApex = length(aTargetPos.xy - apexLocal) * 1.38;
  float waveFront = exp(-pow((distFromApex - uIgnitionWave) * 7.5, 2.0)) * step(0.005, uIgnitionWave);
  float behindWave = smoothstep(uIgnitionWave + 0.04, uIgnitionWave - 0.16, distFromApex) * step(0.005, uIgnitionWave);

  // Product point luminance: crisp bright ^ chevron, HELLA emblem, fluted glass & sharp bezel edges
  float productAlpha = mix(0.18, 0.88, clamp(edge * 0.75 + lum * 0.65 + feat * 0.55, 0.0, 1.0));
  // Dim non-tendril particles gently right behind the ignition sweep as real HD PNG takes over
  float materialFade = mix(1.0, mix(0.08, 0.62, isTendril), behindWave * smoothstep(0.0, 0.35, uIgnitionWave));
  float finalAlpha = mix(mix(terrainAlpha, ringAlpha, t2rSmooth), productAlpha * materialFade, springLock);

  // Surge pure 5,700K white intensity right on the radial ignition crest & ^ chevron
  float chevronPulse = feat * smoothstep(0.55, 1.0, springLock) * 0.38;
  finalAlpha += waveFront * (0.65 + feat * 0.55) * springLock;

  vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  // Perspective-attenuated ultra-fine crisp dot size (1.2px–2.1px, never fuzzy blobs!)
  float depthScale = clamp(5.4 / max(1.2, -mvPosition.z), 0.55, 1.85);
  float featureBoost = mix(1.0, 1.32, feat * springLock) + waveFront * 0.65;
  gl_PointSize = clamp(uPointSizeBase * depthScale * featureBoost * (0.82 + seed * 0.34), 1.05, 4.2);

  vAlpha = clamp(finalAlpha, 0.0, 1.0);
  vBrightness = clamp(0.78 + foldCaustic * 0.22 + chevronPulse + waveFront * 0.85, 0.0, 1.6);
  vSpark = waveFront;
}
`;

const PARTICLE_FRAG = /* glsl */ `
varying float vAlpha;
varying float vBrightness;
varying float vSpark;

void main() {
  if (vAlpha <= 0.004) discard;
  vec2 c = gl_PointCoord - vec2(0.5);
  float d = length(c);
  if (d > 0.5) discard;
  // Crisp hard-edged circular micro-dot matching the 4x zoomed crops (not mushy bokeh!)
  float mask = smoothstep(0.5, 0.14, d);
  // Pure monochrome white (slight 5,700K cool crispness only on ignition surge)
  vec3 col = mix(vec3(0.98, 0.99, 1.0), vec3(1.0, 1.0, 1.0), clamp(vSpark, 0.0, 1.0)) * vBrightness;
  gl_FragColor = vec4(col, mask * vAlpha);
}
`;

// ── Procedural Fallback Target (exact Antares octagonal bezel + ^ chevron + HELLA oval + twin lenses + U-bracket)
// Used instantaneously before antares-cover-front.png finishes decoding, then hot-swapped to real pixel cloud!
function buildProceduralAntaresTargets(
  targetPos: Float32Array,
  targetMeta: Float32Array
): void {
  const rng = makeRng(9057001);
  for (let i = 0; i < POINT_COUNT; i++) {
    const u = (i % GRID_SIDE) / (GRID_SIDE - 1);
    const v = Math.floor(i / GRID_SIDE) / (GRID_SIDE - 1);
    const rChoice = rng();
    let x = 0;
    let y = 0;
    let feat = 0.2;
    let lum = 0.3;
    let edge = 0.2;

    if (rChoice < 0.34) {
      // Octagonal-rounded 9" bezel perimeter
      const ang = u * Math.PI * 2 + (rng() - 0.5) * 0.03;
      const oct = 0.415 - 0.024 * Math.abs(Math.cos(ang * 4));
      const rad = oct * (0.94 + rng() * 0.07);
      x = Math.cos(ang) * rad;
      y = Math.sin(ang) * rad + 0.035;
      edge = 0.95;
      lum = 0.65;
      feat = 0.55;
    } else if (rChoice < 0.50) {
      // Iconic glowing ^ DRL chevron
      const side = rng() < 0.5 ? -1 : 1;
      const t = rng();
      const ax = 0.0;
      const ay = 0.18;
      const bx = side * 0.125;
      const by = -0.015;
      x = lerp(ax, bx, t) + (rng() - 0.5) * 0.022;
      y = lerp(ay, by, t) + (rng() - 0.5) * 0.022;
      edge = 0.95;
      lum = 1.0;
      feat = 1.0;
    } else if (rChoice < 0.62) {
      // Twin lower fluted glass lenses + HELLA center oval
      const sub = rng();
      if (sub < 0.42) {
        const ang = rng() * Math.PI * 2;
        const rad = Math.sqrt(rng());
        x = Math.cos(ang) * 0.072 * rad;
        y = -0.145 + Math.sin(ang) * 0.048 * rad;
        edge = rad > 0.78 ? 0.92 : 0.45;
        lum = 0.88;
        feat = 0.9;
      } else {
        const side = sub < 0.71 ? -1 : 1;
        x = side * (0.145 + rng() * 0.11);
        y = -0.195 + rng() * 0.095;
        edge = 0.78;
        lum = 0.82;
        feat = 0.75;
      }
    } else if (rChoice < 0.70) {
      // Bottom mounting U-bracket
      const t = rng();
      if (t < 0.5) {
        x = (rng() - 0.5) * 0.44;
        y = -0.42 + (rng() - 0.5) * 0.035;
      } else {
        const side = rng() < 0.5 ? -1 : 1;
        const h = rng();
        x = side * lerp(0.22, 0.255, h) + (rng() - 0.5) * 0.025;
        y = lerp(-0.42, -0.30, h);
      }
      edge = 0.85;
      lum = 0.52;
      feat = 0.45;
    } else {
      // Matte charcoal circular housing dome
      const ang = u * Math.PI * 2 + (rng() - 0.5) * 0.15;
      const rad = Math.sqrt(v) * 0.395;
      x = Math.cos(ang) * rad;
      y = Math.sin(ang) * rad + 0.035;
      edge = 0.22;
      lum = 0.28 + 0.18 * (1 - rad / 0.4);
      feat = 0.15;
    }

    const rNorm = clamp(Math.hypot(x, y - 0.035) / 0.43, 0, 1);
    const z = Math.sqrt(Math.max(0, 1 - rNorm * rNorm)) * 0.18 + feat * 0.035;

    targetPos[i * 3] = x;
    targetPos[i * 3 + 1] = y;
    targetPos[i * 3 + 2] = z;

    targetMeta[i * 4] = feat;
    targetMeta[i * 4 + 1] = lum;
    targetMeta[i * 4 + 2] = edge;
    targetMeta[i * 4 + 3] = rng();
  }
}

// ── Real Image-Driven Target Point Cloud Extractor (Sobel Edge + Luminance + Alpha) ──
// Extracts pixel-registered 3D coordinates directly from antares-cover-front.png
// sorted cleanly by polar angle so the Video 2 silk ring collapses seamlessly onto
// every real bevel, the ^ DRL chevron, the HELLA emblem, twin glass windows & U-bracket!
function extractImageTargetCloud(
  img: HTMLImageElement,
  targetPos: Float32Array,
  targetMeta: Float32Array
): boolean {
  if (typeof document === 'undefined' || !img.complete || img.naturalWidth === 0) {
    return false;
  }

  const sampleSize = 256;
  const off = document.createElement('canvas');
  off.width = sampleSize;
  off.height = sampleSize;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return false;

  ctx.clearRect(0, 0, sampleSize, sampleSize);
  ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
  const data = ctx.getImageData(0, 0, sampleSize, sampleSize).data;

  const lumArr = new Float32Array(sampleSize * sampleSize);
  const alphaArr = new Float32Array(sampleSize * sampleSize);
  for (let i = 0; i < sampleSize * sampleSize; i++) {
    const r = data[i * 4] / 255;
    const g = data[i * 4 + 1] / 255;
    const b = data[i * 4 + 2] / 255;
    const a = data[i * 4 + 3] / 255;
    alphaArr[i] = a;
    lumArr[i] = (0.299 * r + 0.587 * g + 0.114 * b) * a;
  }

  interface SampleCandidate {
    x: number;
    y: number;
    z: number;
    feat: number;
    lum: number;
    edge: number;
    weight: number;
    angle: number;
  }

  const candidates: SampleCandidate[] = [];
  let totalWeight = 0;

  for (let py = 1; py < sampleSize - 1; py++) {
    for (let px = 1; px < sampleSize - 1; px++) {
      const idx = py * sampleSize + px;
      const a = alphaArr[idx];
      if (a < 0.14) continue;

      // Sobel gradient on both luminance AND alpha (captures outer silhouette & inner bevel lines)
      const tlL = lumArr[(py - 1) * sampleSize + (px - 1)];
      const tL = lumArr[(py - 1) * sampleSize + px];
      const trL = lumArr[(py - 1) * sampleSize + (px + 1)];
      const lL = lumArr[py * sampleSize + (px - 1)];
      const rL = lumArr[py * sampleSize + (px + 1)];
      const blL = lumArr[(py + 1) * sampleSize + (px - 1)];
      const bL = lumArr[(py + 1) * sampleSize + px];
      const brL = lumArr[(py + 1) * sampleSize + (px + 1)];

      const gxL = -tlL - 2 * lL - blL + trL + 2 * rL + brL;
      const gyL = -tlL - 2 * tL - trL + blL + 2 * bL + brL;
      const gradL = Math.hypot(gxL, gyL);

      const tlA = alphaArr[(py - 1) * sampleSize + (px - 1)];
      const tA = alphaArr[(py - 1) * sampleSize + px];
      const trA = alphaArr[(py - 1) * sampleSize + (px + 1)];
      const lA = alphaArr[py * sampleSize + (px - 1)];
      const rA = alphaArr[py * sampleSize + (px + 1)];
      const blA = alphaArr[(py + 1) * sampleSize + (px - 1)];
      const bA = alphaArr[(py + 1) * sampleSize + px];
      const brA = alphaArr[(py + 1) * sampleSize + (px + 1)];

      const gxA = -tlA - 2 * lA - blA + trA + 2 * rA + brA;
      const gyA = -tlA - 2 * tA - trA + blA + 2 * bA + brA;
      const gradA = Math.hypot(gxA, gyA);

      const lum = lumArr[idx];
      const edge = clamp(gradL * 1.45 + gradA * 0.95, 0, 1);

      // Classify iconic features (^ chevron, HELLA logo, twin fluted glass windows)
      const brightFeature = smoothstep(0.56, 0.88, lum);
      const feat = clamp(Math.max(brightFeature, edge * 0.65), 0, 1);

      // Importance sampling weight: 4× higher density on sharp edges & glowing features
      const weight = 0.22 + edge * 2.4 + brightFeature * 3.2;

      // Normalized [-0.5, 0.5] coordinates (+Y UP for Three.js!)
      const nx = px / (sampleSize - 1) - 0.5;
      const ny = 0.5 - py / (sampleSize - 1);

      // Sculpted 3D relief height (Video 1 topographic depth!)
      const rNorm = clamp(Math.hypot(nx, ny - 0.04) / 0.45, 0, 1);
      const domeZ = Math.sqrt(Math.max(0, 1 - rNorm * rNorm)) * 0.17;
      const reliefZ = domeZ + brightFeature * 0.045 + edge * 0.025;

      totalWeight += weight;
      candidates.push({
        x: nx,
        y: ny,
        z: reliefZ,
        feat,
        lum,
        edge,
        weight,
        angle: Math.atan2(ny - 0.02, nx),
      });
    }
  }

  if (candidates.length < 500 || totalWeight <= 0) return false;

  // Build CDF for deterministic importance sampling of POINT_COUNT points
  const cdf = new Float32Array(candidates.length);
  let acc = 0;
  for (let i = 0; i < candidates.length; i++) {
    acc += candidates[i].weight;
    cdf[i] = acc / totalWeight;
  }

  const rng = makeRng(57008500);
  const picked: Array<{
    x: number;
    y: number;
    z: number;
    feat: number;
    lum: number;
    edge: number;
    seed: number;
    angle: number;
  }> = new Array(POINT_COUNT);

  const jitter = 0.72 / sampleSize;
  for (let i = 0; i < POINT_COUNT; i++) {
    // Stratified CDF sampling for ultra-even distribution with zero gaps
    const target = clamp((i + rng()) / POINT_COUNT, 0, 0.999999);
    let lo = 0;
    let hi = candidates.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (cdf[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    const c = candidates[lo];
    const px = c.x + (rng() - 0.5) * jitter;
    const py = c.y + (rng() - 0.5) * jitter;
    picked[i] = {
      x: px,
      y: py,
      z: c.z + (rng() - 0.5) * 0.008,
      feat: c.feat,
      lum: c.lum,
      edge: c.edge,
      seed: rng(),
      angle: Math.atan2(py, px),
    };
  }

  // Sort picked targets into angular buckets matching GRID_SIDE u-columns!
  // This ensures particles on the Video 2 circular torus flow straight inward
  // to their nearest Antares contour with graceful silk coherence instead of messy chaos.
  picked.sort((a, b) => a.angle - b.angle);

  for (let col = 0; col < GRID_SIDE; col++) {
    for (let row = 0; row < GRID_SIDE; row++) {
      const gridIdx = row * GRID_SIDE + col;
      const srcIdx = col * GRID_SIDE + row;
      const p = picked[srcIdx];
      targetPos[gridIdx * 3] = p.x;
      targetPos[gridIdx * 3 + 1] = p.y;
      targetPos[gridIdx * 3 + 2] = p.z;

      targetMeta[gridIdx * 4] = p.feat;
      targetMeta[gridIdx * 4 + 1] = p.lum;
      targetMeta[gridIdx * 4 + 2] = p.edge;
      targetMeta[gridIdx * 4 + 3] = p.seed;
    }
  }

  return true;
}

// ── Reusable Offscreen Three.js WebGL Particle Morph Engine ──
class AntaresSilkParticleEngine {
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private points: THREE.Points | null = null;
  private occluder: THREE.Mesh | null = null;
  private particleMat: THREE.ShaderMaterial | null = null;
  private occluderMat: THREE.ShaderMaterial | null = null;
  private targetPosAttr: THREE.BufferAttribute | null = null;
  private targetMetaAttr: THREE.BufferAttribute | null = null;

  private lastW = 0;
  private lastH = 0;
  private sampledImageSrc = '';
  private contextLost = false;
  private initialized = false;
  private isSoftwareGl = false;

  // Pre-allocated camera vectors (zero per-frame GC)
  private readonly camPos = new THREE.Vector3();
  private readonly camTarget = new THREE.Vector3();

  private ensureInit(): boolean {
    if (this.initialized) return !this.contextLost && this.renderer !== null;
    if (typeof document === 'undefined') return false;
    this.initialized = true;
    this.isSoftwareGl = detectSoftwareGl();

    try {
      const renderer = new THREE.WebGLRenderer({
        antialias: !this.isSoftwareGl,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(1); // Match caller's backing canvas pixels 1:1
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setClearColor(0x000000, 0);

      renderer.domElement.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        this.contextLost = true;
      });
      renderer.domElement.addEventListener('webglcontextrestored', () => {
        this.contextLost = false;
      });

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(CAMERA_FOV_DEG, 9 / 16, 0.1, 40);
      camera.position.set(0, 0, CAMERA_LOCK_Z);

      // 1. Build structured 228×228 point geometry
      const geometry = new THREE.BufferGeometry();
      const positions = new Float32Array(POINT_COUNT * 3);
      const gridUvs = new Float32Array(POINT_COUNT * 2);
      const targetPos = new Float32Array(POINT_COUNT * 3);
      const targetMeta = new Float32Array(POINT_COUNT * 4);

      for (let row = 0; row < GRID_SIDE; row++) {
        const v = row / (GRID_SIDE - 1);
        for (let col = 0; col < GRID_SIDE; col++) {
          const u = col / (GRID_SIDE - 1);
          const idx = row * GRID_SIDE + col;
          positions[idx * 3] = (u - 0.5) * 4.0;
          positions[idx * 3 + 1] = (v - 0.5) * 4.0;
          positions[idx * 3 + 2] = 0;
          gridUvs[idx * 2] = u;
          gridUvs[idx * 2 + 1] = v;
        }
      }

      buildProceduralAntaresTargets(targetPos, targetMeta);

      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('aGridUv', new THREE.BufferAttribute(gridUvs, 2));
      this.targetPosAttr = new THREE.BufferAttribute(targetPos, 3);
      this.targetMetaAttr = new THREE.BufferAttribute(targetMeta, 4);
      geometry.setAttribute('aTargetPos', this.targetPosAttr);
      geometry.setAttribute('aTargetMeta', this.targetMetaAttr);

      const particleMat = new THREE.ShaderMaterial({
        vertexShader: PARTICLE_VERT,
        fragmentShader: PARTICLE_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uPhaseTerrainToRing: { value: 0 },
          uPhaseRingToProduct: { value: 0 },
          uSweepAngle: { value: 0 },
          uArcDissolveStrength: { value: 0 },
          uIgnitionWave: { value: 0 },
          uLampWorldSize: { value: 1.45 },
          uLampCenterY: { value: 0.05 },
          uTurbulenceScale: { value: 1.0 },
          uPointSizeBase: { value: 1.85 },
        },
        transparent: true,
        depthWrite: false,
        depthTest: true,
        blending: THREE.AdditiveBlending,
      });

      const points = new THREE.Points(geometry, particleMat);
      points.frustumCulled = false;
      points.renderOrder = 2;
      scene.add(points);

      // 2. Invisible Black Depth-Occluder Mesh for Video 1 Terrain Shadow Valleys
      const occGeo = new THREE.PlaneGeometry(1, 1, 64, 64);
      const occMat = new THREE.ShaderMaterial({
        vertexShader: OCCLUDER_VERT,
        fragmentShader: OCCLUDER_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uScaleX: { value: 3.4 },
          uScaleZ: { value: 3.7 },
          uHeightScale: { value: 0.48 },
          uOffsetY: { value: -0.2 },
        },
        depthWrite: true,
        depthTest: true,
        colorWrite: false, // Pure Z-buffer occluder: hides back-slope dots without overwriting canvas!
        side: THREE.DoubleSide,
      });

      const occluder = new THREE.Mesh(occGeo, occMat);
      occluder.frustumCulled = false;
      occluder.renderOrder = 1;
      scene.add(occluder);

      this.renderer = renderer;
      this.scene = scene;
      this.camera = camera;
      this.points = points;
      this.occluder = occluder;
      this.particleMat = particleMat;
      this.occluderMat = occMat;

      if (!this.isSoftwareGl) {
        renderer.compile(scene, camera);
      }
      return true;
    } catch {
      return false;
    }
  }

  private maybeSampleProductImage(img: HTMLImageElement | null): void {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const key = img.currentSrc || img.src || 'loaded';
    if (this.sampledImageSrc === key) return;
    if (!this.targetPosAttr || !this.targetMetaAttr) return;

    const ok = extractImageTargetCloud(
      img,
      this.targetPosAttr.array as Float32Array,
      this.targetMetaAttr.array as Float32Array
    );
    if (ok) {
      this.sampledImageSrc = key;
      this.targetPosAttr.needsUpdate = true;
      this.targetMetaAttr.needsUpdate = true;
    }
  }

  public renderFrame(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    timeSec: number,
    productImg: HTMLImageElement | null,
    turbulenceScale = 1.0
  ): boolean {
    if (!this.ensureInit()) return false;
    if (!this.renderer || !this.scene || !this.camera || !this.particleMat || !this.occluderMat || !this.occluder) {
      return false;
    }

    this.maybeSampleProductImage(productImg);

    const w = Math.max(2, Math.round(width));
    const h = Math.max(2, Math.round(height));
    if (this.lastW !== w || this.lastH !== h) {
      this.lastW = w;
      this.lastH = h;
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    }

    // Exact 1:1 world-to-pixel calibration at CAMERA_LOCK_Z
    const fovRad = (CAMERA_FOV_DEG * Math.PI) / 180;
    const visH = 2 * CAMERA_LOCK_Z * Math.tan(fovRad * 0.5);
    const visW = visH * (w / h);
    const lampWorldSize = Math.min(visW, visH) * LAMP_SIZE_RATIO;
    const lampCenterY = (0.5 - LAMP_CENTER_Y_NORM) * visH;

    // ── 4-Phase Choreography across Act 01 (0.00s – 4.35s) ──
    // Phase 1 (0.00–1.25s): Video 1 Oblique Silk Terrain + Video 3 wisps
    // Phase 2 (1.25–2.50s): Video 2 Head-on Toroidal Silk Vortex + traveling C-arc dissolve sweep
    // Phase 3 (2.50–3.72s): Video 3 + Image-Sampled Elastic Crystallization onto HELLA Antares 9"
    // Phase 4 (3.72–4.35s): Radial optical ignition wave -> seamless HD PNG materialization
    const phaseTerrainToRing = smoothstep(1.08, 1.92, timeSec);
    const phaseRingToProduct = smoothstep(2.42, 3.68, timeSec);

    // Video 2 C-arc sweeping open & snapping closed around the 9" bezel (1.58s–2.48s)
    const arcIn = smoothstep(1.52, 1.88, timeSec);
    const arcOut = 1 - smoothstep(2.18, 2.58, timeSec);
    const arcDissolveStrength = arcIn * arcOut * 0.92;
    const sweepAngle = -0.6 + (timeSec - 1.52) * 3.15;

    // Phase 4 radial ignition sweep from ^ chevron apex (3.62s–4.32s)
    const ignitionWave = smoothstep(3.62, 4.26, timeSec) * 1.38;

    // ── Cinematic 3D Camera Path ──
    // Starts low oblique over the Video 1 terrain -> swings smoothly head-on for Video 2 ring ->
    // glides gently through a subtle 3D parallax reveal (+12° yaw -> 0°) locking dead-on at 3.68s!
    const camSwing = smoothstep(0.95, 2.05, timeSec);
    const camLock = smoothstep(2.45, 3.68, timeSec);

    // Oblique terrain view
    const obsX = Math.sin(timeSec * 0.45) * 0.35;
    const obsY = lampWorldSize * 0.62;
    const obsZ = CAMERA_LOCK_Z * 0.92;

    // Slight heroic 3/4 parallax angle while forming the ring & initial Antares relief,
    // locking dead-on to (0, 0, CAMERA_LOCK_Z) -> (0, 0, 0) at 3.68s for 1:1 PNG registration!
    const midX = lampWorldSize * 0.38 * (1 - camLock);
    const midY = lampWorldSize * 0.16 * (1 - camLock);
    const midZ = lerp(CAMERA_LOCK_Z * 1.08, CAMERA_LOCK_Z, camLock);

    this.camPos.set(
      lerp(obsX, midX, camSwing),
      lerp(obsY, midY, camSwing),
      lerp(obsZ, midZ, camSwing)
    );

    this.camTarget.set(
      0,
      lerp(-lampWorldSize * 0.22, 0, camSwing),
      0
    );

    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camTarget);
    this.camera.updateMatrixWorld();

    // Update depth-occluder mesh: active during Video 1 terrain phase for velvety black valleys,
    // disabled once the terrain lifts into translucent additive Video 2 silk ring!
    this.occluder.visible = phaseTerrainToRing < 0.28;
    if (this.occluder.visible) {
      this.occluderMat.uniforms.uTime.value = timeSec;
      this.occluderMat.uniforms.uScaleX.value = lampWorldSize * 2.35;
      this.occluderMat.uniforms.uScaleZ.value = lampWorldSize * 2.55;
      this.occluderMat.uniforms.uHeightScale.value = lampWorldSize * 0.34;
      this.occluderMat.uniforms.uOffsetY.value = -lampWorldSize * 0.14;
    }

    // Crisp monochrome dot size calibrated to viewport resolution (~1.5px–2.2px at 720p/1080p)
    const minDim = Math.min(w, h);
    const pointSizeBase = clamp(minDim * 0.00265, 1.35, 3.1);

    const u = this.particleMat.uniforms;
    u.uTime.value = timeSec;
    u.uPhaseTerrainToRing.value = phaseTerrainToRing;
    u.uPhaseRingToProduct.value = phaseRingToProduct;
    u.uSweepAngle.value = sweepAngle;
    u.uArcDissolveStrength.value = arcDissolveStrength;
    u.uIgnitionWave.value = ignitionWave;
    u.uLampWorldSize.value = lampWorldSize;
    u.uLampCenterY.value = lampCenterY;
    u.uTurbulenceScale.value = clamp(turbulenceScale, 0.2, 2.0);
    u.uPointSizeBase.value = pointSizeBase;

    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);

    // Composite WebGL point cloud directly onto the 2D studio canvas
    ctx.drawImage(this.renderer.domElement, 0, 0, width, height);
    return true;
  }
}

let sharedEngine: AntaresSilkParticleEngine | null = null;

export function renderAntaresSilkParticleIntro(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  productImg: HTMLImageElement | null,
  turbulenceScale = 1.0
): boolean {
  if (!sharedEngine) {
    sharedEngine = new AntaresSilkParticleEngine();
  }
  return sharedEngine.renderFrame(ctx, width, height, timeSec, productImg, turbulenceScale);
}
