import { AspectMode, clamp, easeInOutCubic, easeOutCubic, lerp } from './timeline';
import { CinemaPlateId, drawCinemaPlate } from './stompPlates';
import { STOMP_COLORS, STOMP_DURATION, StompCustomCopy, StompLayerFlags } from './stompTimeline';

const FONT_STACK = '"Plus Jakarta Sans", "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';

function easeInOutQuart(x: number): number {
  const t = clamp(x, 0, 1);
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function easeOutExpo(x: number): number {
  const t = clamp(x, 0, 1);
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

// Reusable offscreen buffers for true pixel-accurate slit splits & video-in-text knockouts
let bufA: HTMLCanvasElement | null = null;
let bufB: HTMLCanvasElement | null = null;
let bufMask: HTMLCanvasElement | null = null;

function ensureBuffer(existing: HTMLCanvasElement | null, w: number, h: number): HTMLCanvasElement {
  const c = existing ?? document.createElement('canvas');
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
  }
  return c;
}

function progress(t: number, t0: number, t1: number): number {
  if (t1 <= t0) return t >= t1 ? 1 : 0;
  return clamp((t - t0) / (t1 - t0), 0, 1);
}

function drawCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fontSize: number,
  color: string,
  weight = 700,
  alpha = 1,
  scale = 1,
  rotationRad = 0
) {
  if (alpha <= 0.005 || scale <= 0.005) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(x, y);
  if (rotationRad !== 0) ctx.rotate(rotationRad);
  if (scale !== 1) ctx.scale(scale, scale);
  ctx.font = `${weight} ${fontSize}px ${FONT_STACK}`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

function drawPlateOrFallback(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  plate: CinemaPlateId,
  localTime: number,
  layers: StompLayerFlags,
  fallbackColor: string = STOMP_COLORS.obsidian
) {
  if (layers.cinemaPlates) {
    drawCinemaPlate(ctx, w, h, plate, localTime, layers.filmGrade);
  } else {
    ctx.fillStyle = fallbackColor;
    ctx.fillRect(0, 0, w, h);
  }
}

/**
 * Draws TRUE horizontal center-slit split transition:
 * Scene A is sliced cleanly at y = H/2; its top half moves UP by -halfOpen
 * and its bottom half moves DOWN by +halfOpen, while Scene B is revealed
 * inside the expanding center ribbon [H/2 - halfOpen, H/2 + halfOpen].
 */
function renderHorizontalSlitTransition(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: number,
  drawSceneA: (c: CanvasRenderingContext2D) => void,
  drawSceneB: (c: CanvasRenderingContext2D) => void,
  enableSlit: boolean
) {
  if (!enableSlit) {
    if (p < 0.5) drawSceneA(ctx);
    else drawSceneB(ctx);
    return;
  }

  const eased = easeInOutQuart(clamp(p, 0, 1));
  if (eased <= 0.001) {
    drawSceneA(ctx);
    return;
  }
  if (eased >= 0.999) {
    drawSceneB(ctx);
    return;
  }

  bufA = ensureBuffer(bufA, w, h);
  bufB = ensureBuffer(bufB, w, h);
  const ctxA = bufA.getContext('2d');
  const ctxB = bufB.getContext('2d');
  if (!ctxA || !ctxB) {
    drawSceneB(ctx);
    return;
  }

  ctxA.clearRect(0, 0, w, h);
  drawSceneA(ctxA);

  ctxB.clearRect(0, 0, w, h);
  drawSceneB(ctxB);

  const halfH = h * 0.5;
  const halfOpen = eased * halfH;

  // 1. Center expanding ribbon shows Scene B
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, halfH - halfOpen, w, halfOpen * 2);
  ctx.clip();
  ctx.drawImage(bufB, 0, 0);
  ctx.restore();

  // 2. Top half of Scene A pushed upward by -halfOpen
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, halfH - halfOpen + 0.5);
  ctx.clip();
  ctx.drawImage(bufA, 0, -halfOpen);
  ctx.restore();

  // 3. Bottom half of Scene A pushed downward by +halfOpen
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, halfH + halfOpen - 0.5, w, halfH - halfOpen + 1);
  ctx.clip();
  ctx.drawImage(bufA, 0, halfOpen);
  ctx.restore();
}

/**
 * Draws staggered vertical stair-step columns rising from bottom (or dropping from top).
 */
function buildStaggeredColumnClip(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  tStart: number,
  tEnd: number,
  cols: number,
  direction: 'bottom-up' | 'top-down',
  order: 'right-to-left' | 'left-to-right'
) {
  const colW = w / cols;
  const totalDur = tEnd - tStart;
  const staggerSpan = totalDur * 0.42;
  const singleDur = totalDur - staggerSpan;

  ctx.beginPath();
  for (let i = 0; i < cols; i++) {
    const rank = order === 'right-to-left' ? cols - 1 - i : i;
    const delay = cols > 1 ? (rank / (cols - 1)) * staggerSpan : 0;
    const p = easeOutCubic(progress(t, tStart + delay, tStart + delay + singleDur));
    if (p <= 0.001) continue;
    const x = i * colW - 0.5;
    const cw = colW + 1.5;
    if (direction === 'bottom-up') {
      const ch = p * h;
      ctx.rect(x, h - ch, cw, ch + 1);
    } else {
      const ch = p * h;
      ctx.rect(x, 0, cw, ch + 1);
    }
  }
}

/**
 * Draws text filled directly with live cinema plate footage (video-in-text knockout).
 */
function drawKnockoutWord(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  bgColor: string,
  plate: CinemaPlateId,
  localTime: number,
  layers: StompLayerFlags,
  drawLetters: (mctx: CanvasRenderingContext2D) => void
) {
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, w, h);

  if (!layers.knockoutMasks || !layers.cinemaPlates) {
    ctx.save();
    drawLetters(ctx);
    ctx.restore();
    return;
  }

  bufMask = ensureBuffer(bufMask, w, h);
  const mctx = bufMask.getContext('2d');
  if (!mctx) return;

  mctx.clearRect(0, 0, w, h);
  mctx.save();
  mctx.globalCompositeOperation = 'source-over';
  drawLetters(mctx);
  mctx.globalCompositeOperation = 'source-in';
  drawCinemaPlate(mctx, w, h, plate, localTime, layers.filmGrade);
  mctx.restore();

  ctx.drawImage(bufMask, 0, 0);
}

/**
 * Draws the clean Envato-style leaf mark + crisp geometric wordmark endcard.
 */
function drawEndcardBrand(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  brandText: string,
  localTime: number
) {
  ctx.fillStyle = STOMP_COLORS.obsidian;
  ctx.fillRect(0, 0, w, h);

  const label = (brandText || 'envato').trim();
  const baseScale = lerp(1.06, 0.96, easeOutCubic(clamp(localTime / 2.2, 0, 1)));
  const fontSize = Math.min(w, h) * 0.11;

  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.scale(baseScale, baseScale);

  ctx.font = `600 ${fontSize}px ${FONT_STACK}`;
  const textW = ctx.measureText(label).width;
  const iconR = fontSize * 0.42;
  const gap = fontSize * 0.24;
  const totalW = iconR * 1.9 + gap + textW;
  const startX = -totalW * 0.5;

  // Iconic organic teardrop/leaf mark
  ctx.save();
  ctx.translate(startX + iconR * 0.95, fontSize * 0.02);
  ctx.fillStyle = STOMP_COLORS.white;
  ctx.beginPath();
  ctx.moveTo(iconR * 0.52, -iconR * 0.95);
  ctx.bezierCurveTo(iconR * 1.15, -iconR * 0.35, iconR * 0.95, iconR * 0.85, -iconR * 0.12, iconR * 0.92);
  ctx.bezierCurveTo(-iconR * 0.92, iconR * 0.96, -iconR * 1.02, -iconR * 0.08, -iconR * 0.32, -iconR * 0.52);
  ctx.bezierCurveTo(-iconR * 0.52, -iconR * 0.06, -iconR * 0.25, iconR * 0.22, -iconR * 0.05, iconR * 0.12);
  ctx.bezierCurveTo(iconR * 0.24, -iconR * 0.04, iconR * 0.32, -iconR * 0.55, iconR * 0.52, -iconR * 0.95);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Brand wordmark
  ctx.fillStyle = STOMP_COLORS.white;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, startX + iconR * 1.9 + gap, 0);
  ctx.restore();
}

// Helper scene drawers for the 5× consecutive Horizontal Center-Slit chain
function drawTypographyVioletScene(ctx: CanvasRenderingContext2D, w: number, h: number, scaleMult = 1) {
  ctx.fillStyle = STOMP_COLORS.violet;
  ctx.fillRect(0, 0, w, h);
  drawCenteredText(ctx, 'Typography', w * 0.5, h * 0.5, Math.min(w, h) * 0.225, STOMP_COLORS.white, 700, 1, scaleMult);
}

function drawJustScene(ctx: CanvasRenderingContext2D, w: number, h: number, localT: number, layers: StompLayerFlags) {
  drawPlateOrFallback(ctx, w, h, 'roller-palms', localT, layers, '#232830');
  const sc = layers.kineticCamera ? lerp(0.92, 1.06, clamp(localT / 1.15, 0, 1)) : 1;
  drawCenteredText(ctx, 'Just', w * 0.5, h * 0.5, Math.min(w, h) * 0.165, STOMP_COLORS.white, 700, 1, sc);
}

function drawRhythmicScene(ctx: CanvasRenderingContext2D, w: number, h: number, localT: number, layers: StompLayerFlags) {
  drawPlateOrFallback(ctx, w, h, 'arcade-dancer', localT, layers, '#2C2A26');
  const sc = layers.kineticCamera ? lerp(0.88, 1.08, clamp(localT / 1.25, 0, 1)) : 1;
  drawCenteredText(ctx, 'rhythmic', w * 0.5, h * 0.5, Math.min(w, h) * 0.155, STOMP_COLORS.white, 700, 1, sc);
}

function drawMotionScene(ctx: CanvasRenderingContext2D, w: number, h: number, localT: number, layers: StompLayerFlags) {
  drawPlateOrFallback(ctx, w, h, 'purple-ink', localT, layers, '#4A247E');
  const sc = layers.kineticCamera ? lerp(0.88, 1.06, clamp(localT / 1.25, 0, 1)) : 1;
  drawCenteredText(ctx, 'motion', w * 0.5, h * 0.5, Math.min(w, h) * 0.135, STOMP_COLORS.white, 700, 1, sc);
}

function drawAndScene(ctx: CanvasRenderingContext2D, w: number, h: number, localT: number, layers: StompLayerFlags) {
  drawPlateOrFallback(ctx, w, h, 'sky-climber', localT, layers, '#256BB8');
  const sc = layers.kineticCamera ? lerp(0.82, 1.48, easeInOutCubic(clamp(localT / 1.25, 0, 1))) : 1;
  drawCenteredText(ctx, 'and', w * 0.5, h * 0.5, Math.min(w, h) * 0.195, STOMP_COLORS.white, 700, 1, sc);
}

function drawMusicScene(ctx: CanvasRenderingContext2D, w: number, h: number, localT: number, layers: StompLayerFlags) {
  ctx.fillStyle = STOMP_COLORS.obsidian;
  ctx.fillRect(0, 0, w, h);
  const sc = layers.kineticCamera ? lerp(0.95, 1.06, clamp(localT / 1.0, 0, 1)) : 1;
  drawCenteredText(ctx, 'Music', w * 0.5, h * 0.5, Math.min(w, h) * 0.245, STOMP_COLORS.white, 700, 1, sc);
}

function drawDesignVioletScene(ctx: CanvasRenderingContext2D, w: number, h: number, localT: number, layers: StompLayerFlags) {
  ctx.fillStyle = STOMP_COLORS.violet;
  ctx.fillRect(0, 0, w, h);
  const sc = layers.kineticCamera ? lerp(0.92, 1.05, clamp(localT / 0.8, 0, 1)) : 1;
  drawCenteredText(ctx, 'Design.', w * 0.5, h * 0.5, Math.min(w, h) * 0.275, STOMP_COLORS.white, 700, 1, sc);
}

function drawBoardwalkScene(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, layers: StompLayerFlags) {
  drawPlateOrFallback(ctx, w, h, 'boardwalk-sunset', Math.max(0, t - 33.85), layers, '#3A2E2A');
  let word = 'buy the best';
  let localWordT = t - 34.0;
  if (t >= 35.46) {
    word = 'follow us';
    localWordT = t - 35.46;
  } else if (t >= 34.62) {
    word = 'items';
    localWordT = t - 34.62;
  }
  const popScale = layers.kineticCamera
    ? lerp(0.9, 1.0, easeOutCubic(clamp(localWordT / 0.14, 0, 1)))
    : 1;
  drawCenteredText(ctx, word, w * 0.5, h * 0.5, Math.min(w, h) * 0.125, STOMP_COLORS.white, 700, 1, popScale);
}

/**
 * Master 60fps Canvas 2D frame renderer for "Dynamic Stomp Opener" (39.24s, 2354 frames).
 */
export function renderStompFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  layers: StompLayerFlags,
  copy: StompCustomCopy,
  _aspect: AspectMode
) {
  const t = ((timeSec % STOMP_DURATION) + STOMP_DURATION) % STOMP_DURATION;
  const w = width;
  const h = height;
  const unit = Math.min(w, h);

  const openerWord = copy.opener.trim() || 'Hello!';
  const heroWord = copy.heroWord.trim() || 'New';
  const titleCard = copy.titleCard.trim() || 'Stomp Opener';
  const statementParts = (copy.statement.trim() || 'LOVE THE WORDS.').split(/\s+/);
  const st1 = statementParts[0] || 'LOVE';
  const st2 = statementParts[1] || 'THE';
  const st3 = statementParts.slice(2).join(' ') || 'WORDS.';

  ctx.save();

  // ============================================================================
  // ACT 01A (0.00s–2.28s): "Hello!" slam -> "Hello! Meet up with" -> 5-col Obsidian Curtain
  // ============================================================================
  if (t < 2.28) {
    const isExpanded = t >= 1.0;
    const text = isExpanded ? `${openerWord} Meet up with` : openerWord;

    let scale = 1;
    let alpha = 1;
    if (!isExpanded) {
      const pIn = progress(t, 0.02, 0.38);
      scale = layers.kineticCamera
        ? lerp(4.6, 0.92, easeOutExpo(pIn)) * lerp(1.0, 0.78, progress(t, 0.38, 1.0))
        : 0.85;
      alpha = easeOutCubic(progress(t, 0.04, 0.28));
    } else {
      scale = layers.kineticCamera ? lerp(0.82, 0.74, progress(t, 1.0, 2.28)) : 0.78;
    }

    const fs = unit * 0.145;

    // Base lavender ice background + obsidian text
    ctx.fillStyle = STOMP_COLORS.lavender;
    ctx.fillRect(0, 0, w, h);
    drawCenteredText(ctx, text, w * 0.5, h * 0.5, fs, STOMP_COLORS.obsidian, 700, alpha, scale);

    // 1.58s–2.04s: 5-column rising obsidian curtain with instant text polarity inversion
    if (t >= 1.58) {
      ctx.save();
      if (layers.slitTransitions) {
        buildStaggeredColumnClip(ctx, w, h, t, 1.58, 2.04, 5, 'bottom-up', 'right-to-left');
        ctx.clip();
      }
      ctx.fillStyle = STOMP_COLORS.obsidian;
      ctx.fillRect(0, 0, w, h);
      drawCenteredText(ctx, text, w * 0.5, h * 0.5, fs, STOMP_COLORS.white, 700, 1, scale);
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  // ============================================================================
  // ACT 01B (2.28s–4.20s): Push-Up -> Video-Knockout "New" -> Bottom-Up Aerial City Reveal
  // ============================================================================
  if (t < 4.2) {
    const pushP = easeOutCubic(progress(t, 2.28, 2.46));
    const pushY = layers.slitTransitions ? (1 - pushP) * h : 0;

    // Outgoing obsidian "Hello! Meet up with" pushed off top edge
    if (pushP < 0.995) {
      ctx.save();
      ctx.translate(0, pushY - h);
      ctx.fillStyle = STOMP_COLORS.obsidian;
      ctx.fillRect(0, 0, w, h);
      drawCenteredText(ctx, `${openerWord} Meet up with`, w * 0.5, h * 0.5, unit * 0.145, STOMP_COLORS.white, 700, 1, 0.74);
      ctx.restore();
    }

    // Incoming "New" scene
    ctx.save();
    ctx.translate(0, pushY);

    const cityT = Math.max(0, t - 2.28);
    // Continuous smooth zoom-out of "New" from giant 3.15x down to crisp 0.64x
    const wordScale = layers.kineticCamera
      ? t < 3.22
        ? lerp(3.25, 1.18, easeOutCubic(progress(t, 2.32, 3.22)))
        : lerp(1.18, 0.64, easeInOutCubic(progress(t, 3.22, 4.18)))
      : 1.1;

    const baseFs = unit * 0.22;

    const drawStaggeredHeroLetters = (targetCtx: CanvasRenderingContext2D, color: string) => {
      targetCtx.save();
      targetCtx.translate(w * 0.5, h * 0.52);
      targetCtx.scale(wordScale, wordScale);
      targetCtx.font = `800 ${baseFs}px ${FONT_STACK}`;
      targetCtx.fillStyle = color;
      targetCtx.textBaseline = 'middle';
      targetCtx.textAlign = 'left';

      const chars = [...heroWord];
      const totalW = targetCtx.measureText(heroWord).width;
      let cursorX = -totalW * 0.5;
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        const cw = targetCtx.measureText(ch).width;
        const lp = easeOutCubic(progress(t, 2.29 + i * 0.055, 2.42 + i * 0.065));
        if (lp > 0.005) {
          targetCtx.save();
          targetCtx.globalAlpha = lp;
          targetCtx.translate(cursorX, (1 - lp) * baseFs * 0.35);
          targetCtx.fillText(ch, 0, 0);
          targetCtx.restore();
        }
        cursorX += cw;
      }
      targetCtx.restore();
    };

    // Layer 1: Lavender background + video-filled knockout letters
    drawKnockoutWord(ctx, w, h, STOMP_COLORS.lavender, 'aerial-city', cityT, layers, (mctx) => {
      drawStaggeredHeroLetters(mctx, STOMP_COLORS.obsidian);
    });

    // Layer 2 (3.12s–3.36s): 3-column bottom-up cityscape reveal turning "New" pure white!
    if (t >= 3.12) {
      ctx.save();
      if (layers.slitTransitions) {
        buildStaggeredColumnClip(ctx, w, h, t, 3.12, 3.38, 3, 'bottom-up', 'left-to-right');
        ctx.clip();
      }
      drawPlateOrFallback(ctx, w, h, 'aerial-city', cityT, layers, '#2A2522');
      drawStaggeredHeroLetters(ctx, STOMP_COLORS.white);
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
    return;
  }

  // ============================================================================
  // ACT 02A (4.20s–5.00s): Top-Down Lavender Drop -> Tilting "Dynamic"
  // ============================================================================
  if (t < 5.0) {
    const dropP = easeOutCubic(progress(t, 4.18, 4.4));

    // Underlying receding aerial city still visible at bottom during 4.18s–4.40s
    if (dropP < 0.995) {
      drawPlateOrFallback(ctx, w, h, 'aerial-city', t - 2.28, layers, '#2A2522');
      drawCenteredText(ctx, heroWord, w * 0.5, h * (0.52 + dropP * 0.45), unit * 0.22, STOMP_COLORS.white, 800, 1, 0.62);
    }

    ctx.save();
    if (layers.slitTransitions && dropP < 0.995) {
      buildStaggeredColumnClip(ctx, w, h, t, 4.18, 4.4, 3, 'top-down', 'right-to-left');
      ctx.clip();
    }
    ctx.fillStyle = STOMP_COLORS.lavender;
    ctx.fillRect(0, 0, w, h);

    const enterY = lerp(h * 0.16, h * 0.5, easeOutCubic(progress(t, 4.2, 4.44)));
    // Anticipation CW tilt from 4.66s -> 5.00s right into the rotating violet square!
    const tiltDeg = layers.kineticCamera ? lerp(0, 18, easeInOutCubic(progress(t, 4.64, 5.0))) : 0;
    const sc = layers.kineticCamera ? lerp(1.02, 0.88, progress(t, 4.4, 5.0)) : 1;

    drawCenteredText(
      ctx,
      'Dynamic',
      w * 0.5,
      enterY,
      unit * 0.14,
      STOMP_COLORS.obsidian,
      700,
      1,
      sc,
      (tiltDeg * Math.PI) / 180
    );
    ctx.restore();
    ctx.restore();
    return;
  }

  // ============================================================================
  // ACT 02B (5.00s–6.20s): Rotating Violet Square (#996EFE) over Riverside Cyclist
  // ============================================================================
  if (t < 6.2) {
    const localT = t - 5.0;
    drawPlateOrFallback(ctx, w, h, 'riverside-cyclist', localT, layers, '#333A38');

    const p = easeOutExpo(progress(t, 5.0, 6.08));
    const sqSize = layers.kineticCamera ? lerp(unit * 0.88, unit * 0.42, p) : unit * 0.48;
    const sqRot = layers.kineticCamera ? lerp(-34, -6, p) * (Math.PI / 180) : -0.1;

    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(sqRot);
    ctx.fillStyle = STOMP_COLORS.violet;
    ctx.fillRect(-sqSize * 0.5, -sqSize * 0.5, sqSize, sqSize);
    ctx.restore();

    const textRot = layers.kineticCamera ? lerp(-21, -2, p) * (Math.PI / 180) : 0;
    const textScale = layers.kineticCamera ? lerp(1.42, 0.72, p) : 0.9;
    drawCenteredText(ctx, titleCard, w * 0.5, h * 0.5, unit * 0.135, STOMP_COLORS.white, 700, 1, textScale, textRot);

    // 6.06s–6.20s: Staggered lavender curtain clearing out into "LOVE THE WORDS."
    if (t >= 6.06 && layers.slitTransitions) {
      ctx.save();
      buildStaggeredColumnClip(ctx, w, h, t, 6.06, 6.2, 3, 'bottom-up', 'right-to-left');
      ctx.clip();
      ctx.fillStyle = STOMP_COLORS.lavender;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    ctx.restore();
    return;
  }

  // ============================================================================
  // ACT 02C (6.20s–8.42s): Stacked Left-Aligned "LOVE / THE / WORDS." + Portrait Wipe Inversion
  // ============================================================================
  if (t < 8.42) {
    const slideLeftP = easeInOutCubic(progress(t, 8.2, 8.42));
    const slideX = layers.slitTransitions ? -slideLeftP * w : 0;

    // Peek of Purple Marina Bay behind as portrait exits left (8.20s–8.42s)
    if (slideLeftP > 0.005) {
      drawPlateOrFallback(ctx, w, h, 'purple-marina', Math.max(0, t - 8.2), layers, '#351A6E');
    }

    const drawStackedWords = (color: string) => {
      const a1 = easeOutCubic(progress(t, 6.2, 6.4));
      const a2 = easeOutCubic(progress(t, 6.46, 6.62));
      const a3 = easeOutCubic(progress(t, 6.64, 6.82));
      const blockScale = layers.kineticCamera
        ? lerp(1.06, 0.88, easeOutCubic(progress(t, 6.2, 7.6)))
        : 0.95;

      const fs = unit * 0.31;
      const lineH = fs * 0.9;
      ctx.save();
      ctx.translate(w * 0.08, h * 0.5);
      ctx.scale(blockScale, blockScale);
      ctx.font = `800 ${fs}px ${FONT_STACK}`;
      ctx.fillStyle = color;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';

      if (a1 > 0.01) {
        ctx.globalAlpha = a1;
        ctx.fillText(st1, 0, -lineH);
      }
      if (a2 > 0.01) {
        ctx.globalAlpha = a2;
        ctx.fillText(st2, 0, 0);
      }
      if (a3 > 0.01) {
        ctx.globalAlpha = a3;
        ctx.fillText(st3, 0, lineH);
      }
      ctx.restore();
    };

    ctx.save();
    ctx.translate(slideX, 0);

    // Base lavender matte + violet stacked typography
    ctx.fillStyle = STOMP_COLORS.lavender;
    ctx.fillRect(0, 0, w, h);
    drawStackedWords(STOMP_COLORS.violet);

    // 7.30s–7.58s: Staggered bottom-up Warm Macro Portrait turning words crisp white
    if (t >= 7.3) {
      ctx.save();
      if (layers.slitTransitions) {
        buildStaggeredColumnClip(ctx, w, h, t, 7.3, 7.58, 3, 'bottom-up', 'right-to-left');
        ctx.clip();
      }
      drawPlateOrFallback(ctx, w, h, 'macro-portrait', t - 7.3, layers, '#4C3327');
      drawStackedWords(STOMP_COLORS.white);
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
    return;
  }

  // ============================================================================
  // ACT 03A (8.42s–10.18s): Purple Duotone Marina + 3-Col Obsidian Shutters + Sliding Tag Bar
  // ============================================================================
  if (t < 10.18) {
    const localT = t - 8.42;
    drawPlateOrFallback(ctx, w, h, 'purple-marina', localT, layers, '#351A6E');

    // 3 vertical obsidian shutter bars narrowing cleanly down to 0px right-to-left (8.42s–8.92s)
    if (t < 8.94 && layers.slitTransitions) {
      const cols = 3;
      const colW = w / cols;
      ctx.fillStyle = STOMP_COLORS.obsidian;
      for (let i = 0; i < cols; i++) {
        const delay = i * 0.08;
        const openP = easeOutCubic(progress(t, 8.42 + delay, 8.76 + delay));
        const barW = (1 - openP) * colW * 0.85;
        if (barW > 0.5) {
          ctx.fillRect(i * colW + (colW - barW), 0, barW, h);
        }
      }
    }

    // Word-by-word fade-in: "Create" -> "Create your" -> "Create your unique"
    const fs = unit * 0.125;
    const barP = easeOutExpo(progress(t, 9.42, 9.58));

    // Solid obsidian horizontal tag bar sliding in fast from left edge at 9.42s!
    if (barP > 0.005) {
      const barH = fs * 1.65;
      ctx.fillStyle = STOMP_COLORS.obsidian;
      ctx.fillRect(0, h * 0.5 - barH * 0.5, w * barP, barH);
    }

    const words = [
      { text: 'Create', a: easeOutCubic(progress(t, 8.76, 8.92)) },
      { text: 'your', a: easeOutCubic(progress(t, 8.98, 9.14)) },
      { text: 'unique', a: easeOutCubic(progress(t, 9.16, 9.34)) },
    ];
    const phraseScale = layers.kineticCamera ? lerp(0.86, 1.06, easeOutCubic(progress(t, 8.8, 9.65))) : 1;

    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(phraseScale, phraseScale);
    ctx.font = `700 ${fs}px ${FONT_STACK}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    const spaceW = ctx.measureText(' ').width;
    const widths = words.map((item) => ctx.measureText(item.text).width);
    const totalW = widths[0] + widths[1] + widths[2] + spaceW * 2;
    let cx = -totalW * 0.5;

    for (let i = 0; i < words.length; i++) {
      if (words[i].a > 0.01) {
        ctx.globalAlpha = words[i].a;
        ctx.fillStyle = STOMP_COLORS.white;
        ctx.fillText(words[i].text, cx, 0);
      }
      cx += widths[i] + spaceW;
    }
    ctx.restore();

    ctx.restore();
    return;
  }

  // ============================================================================
  // ACT 03B (10.18s–10.78s): Colossal Obsidian "VIDEO" Stomp Cut
  // ============================================================================
  if (t < 10.78) {
    ctx.fillStyle = STOMP_COLORS.obsidian;
    ctx.fillRect(0, 0, w, h);
    const sc = layers.kineticCamera ? lerp(0.95, 1.05, progress(t, 10.18, 10.78)) : 1;
    drawCenteredText(ctx, 'VIDEO', w * 0.5, h * 0.52, unit * 0.46, STOMP_COLORS.white, 800, 1, sc);
    ctx.restore();
    return;
  }

  // ============================================================================
  // ACT 03C (10.78s–11.98s): Sunlit Colonnade Neon-Orange Dancer "Rythmic. Amazing. Clean."
  // ============================================================================
  if (t < 11.98) {
    drawPlateOrFallback(ctx, w, h, 'orange-dancer', t - 10.78, layers, '#3D2B1F');

    let phrase = 'Rythmic.';
    if (t >= 11.52) phrase = 'Rythmic. Amazing. Clean.';
    else if (t >= 11.26) phrase = 'Rythmic. Amazing.';

    const sc = layers.kineticCamera ? lerp(0.94, 1.04, progress(t, 10.78, 11.92)) : 1;
    drawCenteredText(ctx, phrase, w * 0.5, h * 0.54, unit * 0.115, STOMP_COLORS.white, 700, 1, sc);

    // 11.86s–11.98s: Fast obsidian drop curtain into giant marquee
    if (t >= 11.86 && layers.slitTransitions) {
      const p = easeOutCubic(progress(t, 11.86, 11.98));
      ctx.fillStyle = STOMP_COLORS.obsidian;
      ctx.fillRect(0, 0, w, h * p);
    }

    ctx.restore();
    return;
  }

  // ============================================================================
  // ACT 04A (11.98s–14.08s): Giant High-Velocity R→L Marquee + 3-Col Inversion + Kerning Snap
  // ============================================================================
  if (t < 14.08) {
    if (t < 13.36) {
      const p = progress(t, 11.98, 13.36);
      const marqueeFs = unit * 0.44;
      ctx.font = `800 ${marqueeFs}px ${FONT_STACK}`;
      const marqueeText = "Grab your viewer's";
      const tw = ctx.measureText(marqueeText).width;
      const mx = lerp(w * 0.96, -tw - w * 0.08, p);

      // Base obsidian + white rushing marquee
      ctx.fillStyle = STOMP_COLORS.obsidian;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = STOMP_COLORS.white;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(marqueeText, mx, h * 0.52);

      // 12.88s–13.36s: 3 vertical lavender columns sweeping right-to-left inverting marquee black!
      if (t >= 12.88) {
        ctx.save();
        const cols = 3;
        const colW = w / cols;
        ctx.beginPath();
        for (let i = 0; i < cols; i++) {
          const rank = cols - 1 - i;
          const cp = easeOutCubic(progress(t, 12.88 + rank * 0.09, 13.18 + rank * 0.09));
          if (cp > 0.005) {
            const cw = cp * colW + 1.5;
            ctx.rect(i * colW + (colW - cw), 0, cw, h);
          }
        }
        ctx.clip();
        ctx.fillStyle = STOMP_COLORS.lavender;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = STOMP_COLORS.obsidian;
        ctx.fillText(marqueeText, mx, h * 0.52);
        ctx.restore();
      }
    } else {
      // 13.36s–14.08s: Wide-spaced "Grab   your   viewer's" pulling tight while scaling UP!
      ctx.fillStyle = STOMP_COLORS.lavender;
      ctx.fillRect(0, 0, w, h);

      const p = easeOutCubic(progress(t, 13.36, 13.86));
      const extraGap = layers.kineticCamera ? lerp(unit * 0.085, 0, p) : 0;
      const sc = layers.kineticCamera ? lerp(0.76, 1.12, easeInOutCubic(progress(t, 13.36, 14.08))) : 1;
      const fs = unit * 0.11;

      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      ctx.scale(sc, sc);
      ctx.font = `700 ${fs}px ${FONT_STACK}`;
      ctx.fillStyle = STOMP_COLORS.obsidian;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';

      const w1 = ctx.measureText('Grab').width;
      const w2 = ctx.measureText('your').width;
      const w3 = ctx.measureText("viewer's").width;
      const sp = ctx.measureText(' ').width + extraGap;
      const totalW = w1 + w2 + w3 + sp * 2;
      const sx = -totalW * 0.5;

      ctx.fillText('Grab', sx, 0);
      ctx.fillText('your', sx + w1 + sp, 0);
      ctx.fillText("viewer's", sx + w1 + sp + w2 + sp, 0);
      ctx.restore();
    }

    ctx.restore();
    return;
  }

  // ============================================================================
  // ACT 04B (14.08s–15.96s): Tri-State Stomp Flash "Attention!" (Violet -> Lavender -> Neon-X)
  // ============================================================================
  if (t < 15.96) {
    if (t < 14.68) {
      // State 1: Solid Electric Violet #996EFE
      ctx.fillStyle = STOMP_COLORS.violet;
      ctx.fillRect(0, 0, w, h);
      const sc = layers.kineticCamera ? lerp(1.1, 0.98, progress(t, 14.08, 14.68)) : 1;
      drawCenteredText(ctx, 'Attention!', w * 0.5, h * 0.5, unit * 0.25, STOMP_COLORS.white, 700, 1, sc);
    } else {
      // State 2: Lavender #F3F4FD + obsidian "Attention!"
      const sc = layers.kineticCamera ? lerp(0.84, 0.72, progress(t, 14.68, 15.84)) : 0.78;
      const fs = unit * 0.2;
      ctx.fillStyle = STOMP_COLORS.lavender;
      ctx.fillRect(0, 0, w, h);
      drawCenteredText(ctx, 'Attention!', w * 0.5, h * 0.5, fs, STOMP_COLORS.obsidian, 700, 1, sc);

      // State 3 (15.18s–15.96s): Bottom-up Neon-X Diamond Stage turning text crisp white
      if (t >= 15.18) {
        ctx.save();
        if (layers.slitTransitions) {
          buildStaggeredColumnClip(ctx, w, h, t, 15.18, 15.34, 3, 'bottom-up', 'right-to-left');
          ctx.clip();
        }
        drawPlateOrFallback(ctx, w, h, 'neon-diamond', t - 15.18, layers, '#221C26');
        const liftY = layers.kineticCamera ? lerp(h * 0.5, h * 0.42, progress(t, 15.22, 15.86)) : h * 0.5;
        drawCenteredText(ctx, 'Attention!', w * 0.5, liftY, fs, STOMP_COLORS.white, 700, 1, sc);
        ctx.restore();
      }

      // 15.80s–15.96s: Staggered bottom-up obsidian wipe out
      if (t >= 15.8 && layers.slitTransitions) {
        ctx.save();
        buildStaggeredColumnClip(ctx, w, h, t, 15.8, 15.96, 3, 'bottom-up', 'right-to-left');
        ctx.clip();
        ctx.fillStyle = STOMP_COLORS.obsidian;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
    }

    ctx.restore();
    return;
  }

  // ============================================================================
  // ACT 05A (15.96s–18.52s): Beat-Pulsing Receding "Make awesome" on Obsidian
  // ============================================================================
  if (t < 18.52) {
    ctx.fillStyle = STOMP_COLORS.obsidian;
    ctx.fillRect(0, 0, w, h);

    // Alternating clap-synced word brightness profile measured directly from frames 16.0s–18.5s
    let aMake = 0;
    let aAwesome = 0;
    if (t < 16.36) {
      aMake = lerp(0.08, 0.55, progress(t, 16.05, 16.36));
      aAwesome = 0;
    } else if (t < 16.54) {
      aMake = 1;
      aAwesome = lerp(0.38, 0.9, progress(t, 16.36, 16.54));
    } else if (t < 17.18) {
      aMake = 1;
      aAwesome = 1;
    } else if (t < 17.48) {
      aMake = 0.2;
      aAwesome = 1;
    } else if (t < 17.62) {
      aMake = 1;
      aAwesome = 0.24;
    } else if (t < 17.88) {
      aMake = 1;
      aAwesome = 1;
    } else if (t < 18.08) {
      aMake = 1;
      aAwesome = 0.24;
    } else if (t < 18.28) {
      aMake = 1;
      aAwesome = 1;
    } else {
      aMake = 1;
      aAwesome = 0.22;
    }

    const sc = layers.kineticCamera ? lerp(1.16, 0.56, progress(t, 16.3, 18.52)) : 0.85;
    const fs = unit * 0.145;

    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(sc, sc);
    ctx.font = `700 ${fs}px ${FONT_STACK}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    const wMake = ctx.measureText('Make').width;
    const wSp = ctx.measureText(' ').width;
    const wAw = ctx.measureText('awesome').width;
    const sx = -(wMake + wSp + wAw) * 0.5;

    ctx.fillStyle = STOMP_COLORS.white;
    ctx.globalAlpha = aMake;
    ctx.fillText('Make', sx, 0);
    ctx.globalAlpha = aAwesome;
    ctx.fillText('awesome', sx + wMake + wSp, 0);
    ctx.restore();

    ctx.restore();
    return;
  }

  // ============================================================================
  // ACT 05B (18.52s–24.75s): 5× CONSECUTIVE HORIZONTAL CENTER-SLIT SPLIT CHAIN!
  // Typography -> Just -> rhythmic -> motion -> and -> Music
  // ============================================================================
  if (t < 18.66) {
    drawTypographyVioletScene(ctx, w, h, layers.kineticCamera ? lerp(1.06, 0.98, progress(t, 18.52, 18.66)) : 1);
    ctx.restore();
    return;
  }

  if (t < 19.86) {
    // Slit 1 (18.66s–19.22s): "Typography" splits open -> "Just" (Roller Skaters)
    const slitP = progress(t, 18.66, 19.22);
    renderHorizontalSlitTransition(
      ctx,
      w,
      h,
      slitP,
      (c) => drawTypographyVioletScene(c, w, h, 0.98),
      (c) => drawJustScene(c, w, h, Math.max(0, t - 18.85), layers),
      layers.slitTransitions
    );
    ctx.restore();
    return;
  }

  if (t < 21.06) {
    // Slit 2 (19.86s–20.32s): "Just" splits open -> "rhythmic" (Arcade Street Dancer)
    const slitP = progress(t, 19.86, 20.32);
    renderHorizontalSlitTransition(
      ctx,
      w,
      h,
      slitP,
      (c) => drawJustScene(c, w, h, t - 18.85, layers),
      (c) => drawRhythmicScene(c, w, h, Math.max(0, t - 19.95), layers),
      layers.slitTransitions
    );
    ctx.restore();
    return;
  }

  if (t < 22.28) {
    // Slit 3 (21.06s–21.54s): "rhythmic" splits open -> "motion" (Purple Ink Cloud)
    const slitP = progress(t, 21.06, 21.54);
    renderHorizontalSlitTransition(
      ctx,
      w,
      h,
      slitP,
      (c) => drawRhythmicScene(c, w, h, t - 19.95, layers),
      (c) => drawMotionScene(c, w, h, Math.max(0, t - 21.15), layers),
      layers.slitTransitions
    );
    ctx.restore();
    return;
  }

  if (t < 23.48) {
    // Slit 4 (22.28s–22.76s): "motion" splits open -> "and" (Blue Sky Chrome Climber Bars)
    const slitP = progress(t, 22.28, 22.76);
    renderHorizontalSlitTransition(
      ctx,
      w,
      h,
      slitP,
      (c) => drawMotionScene(c, w, h, t - 21.15, layers),
      (c) => drawAndScene(c, w, h, Math.max(0, t - 22.36), layers),
      layers.slitTransitions
    );
    ctx.restore();
    return;
  }

  if (t < 24.72) {
    // Slit 5 (23.48s–23.94s): "and" splits open -> Obsidian "Music"
    const slitP = progress(t, 23.48, 23.94);
    renderHorizontalSlitTransition(
      ctx,
      w,
      h,
      slitP,
      (c) => drawAndScene(c, w, h, t - 22.36, layers),
      (c) => drawMusicScene(c, w, h, Math.max(0, t - 23.56), layers),
      layers.slitTransitions
    );
    ctx.restore();
    return;
  }

  // ============================================================================
  // ACT 06A (24.72s–26.28s): Neon Club Drop "So, what about" -> Reverse Slit Pinch!
  // ============================================================================
  if (t < 26.28) {
    const dropP = easeOutCubic(progress(t, 24.72, 24.98));
    const pinchP = easeInOutQuart(progress(t, 26.0, 26.28));

    // Underlying obsidian "Music" pushed down during 24.72s–24.98s
    if (dropP < 0.995) {
      drawMusicScene(ctx, w, h, 1.15, layers);
    }

    // Lavender backdrop revealed as the neon club scene pinches shut at 26.00s–26.28s
    if (pinchP > 0.005) {
      ctx.fillStyle = STOMP_COLORS.lavender;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.save();
    if (pinchP > 0.005 && layers.slitTransitions) {
      const bandH = Math.max(0, (1 - pinchP) * h);
      ctx.beginPath();
      ctx.rect(0, h * 0.5 - bandH * 0.5, w, bandH);
      ctx.clip();
    } else if (dropP < 0.995 && layers.slitTransitions) {
      ctx.beginPath();
      ctx.rect(0, 0, w, h * dropP);
      ctx.clip();
    }

    drawPlateOrFallback(ctx, w, h, 'neon-club', t - 24.72, layers, '#0B1224');

    const a1 = easeOutCubic(progress(t, 25.06, 25.24));
    const a2 = easeOutCubic(progress(t, 25.28, 25.44));
    const a3 = easeOutCubic(progress(t, 25.46, 25.64));
    const fs = unit * 0.135;
    const sc = layers.kineticCamera ? lerp(1.04, 0.94, progress(t, 25.0, 26.0)) : 1;

    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(sc, sc);
    ctx.font = `700 ${fs}px ${FONT_STACK}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    const parts = [
      { txt: 'So,', a: a1 },
      { txt: 'what', a: a2 },
      { txt: 'about', a: a3 },
    ];
    const sp = ctx.measureText(' ').width;
    const ws = parts.map((p) => ctx.measureText(p.txt).width);
    let cx = -(ws[0] + ws[1] + ws[2] + sp * 2) * 0.5;
    ctx.fillStyle = STOMP_COLORS.white;
    for (let i = 0; i < parts.length; i++) {
      if (parts[i].a > 0.01) {
        ctx.globalAlpha = parts[i].a;
        ctx.fillText(parts[i].txt, cx, 0);
      }
      cx += ws[i] + sp;
    }
    ctx.restore();

    ctx.restore();
    ctx.restore();
    return;
  }

  // ============================================================================
  // ACT 06B (26.28s–27.68s): Receding "The Future?" on Lavender Matte
  // ============================================================================
  if (t < 27.68) {
    ctx.fillStyle = STOMP_COLORS.lavender;
    ctx.fillRect(0, 0, w, h);

    const aThe = easeOutCubic(progress(t, 26.28, 26.4));
    const aFut = easeOutCubic(progress(t, 26.38, 26.52));
    const sc = layers.kineticCamera
      ? lerp(1.12, 0.34, easeOutCubic(progress(t, 26.28, 27.68)))
      : 0.85;
    const fs = unit * 0.16;

    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(sc, sc);
    ctx.font = `700 ${fs}px ${FONT_STACK}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    const w1 = ctx.measureText('The').width;
    const sp = ctx.measureText(' ').width;
    const w2 = ctx.measureText('Future?').width;
    const sx = -(w1 + sp + w2) * 0.5;

    ctx.fillStyle = STOMP_COLORS.obsidian;
    ctx.globalAlpha = aThe;
    ctx.fillText('The', sx, 0);
    ctx.globalAlpha = aFut;
    ctx.fillText('Future?', sx + w1 + sp, 0);
    ctx.restore();

    ctx.restore();
    return;
  }

  // ============================================================================
  // ACT 06C (27.68s–29.98s): "CREATE" -> Whip-Left -> Ruby Sunglasses "Fast and Easy" Dual Jump!
  // ============================================================================
  if (t < 29.98) {
    const slideP = easeInOutCubic(progress(t, 28.44, 28.62));

    // Left panel: Obsidian "CREATE"
    if (slideP < 0.995) {
      ctx.save();
      ctx.translate(-slideP * w, 0);
      ctx.fillStyle = STOMP_COLORS.obsidian;
      ctx.fillRect(0, 0, w, h);
      const cScale = layers.kineticCamera ? lerp(1.06, 0.94, progress(t, 27.68, 28.44)) : 1;
      drawCenteredText(ctx, 'CREATE', w * 0.5, h * 0.5, unit * 0.22, STOMP_COLORS.white, 700, 1, cScale);
      ctx.restore();
    }

    // Right panel: Ruby Sunglasses Fashion Portrait + "Fast and Easy" with 2 giant stomp scale-jumps!
    if (slideP > 0.005) {
      ctx.save();
      ctx.translate((1 - slideP) * w, 0);
      drawPlateOrFallback(ctx, w, h, 'ruby-sunglasses', Math.max(0, t - 28.44), layers, '#280C11');

      const aFast = easeOutCubic(progress(t, 28.5, 28.6));
      const aAnd = easeOutCubic(progress(t, 28.6, 28.7));
      const aEasy = easeOutCubic(progress(t, 28.7, 28.82));

      // Dual stomp scale jump: 1.0x -> 2.15x at 29.18s -> 4.45x macro at 29.48s!
      let jumpScale = 1.0;
      if (layers.kineticCamera) {
        if (t >= 29.48) {
          jumpScale = lerp(4.35, 4.75, progress(t, 29.48, 29.98));
        } else if (t >= 29.18) {
          jumpScale = lerp(2.1, 2.28, progress(t, 29.18, 29.48));
        } else {
          jumpScale = lerp(1.04, 0.92, progress(t, 28.52, 29.18));
        }
      }

      const fs = unit * 0.11;
      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      ctx.scale(jumpScale, jumpScale);
      ctx.font = `700 ${fs}px ${FONT_STACK}`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';

      const pList = [
        { txt: 'Fast', a: aFast },
        { txt: 'and', a: aAnd },
        { txt: 'Easy', a: aEasy },
      ];
      const sp = ctx.measureText(' ').width;
      const ws = pList.map((p) => ctx.measureText(p.txt).width);
      let cx = -(ws[0] + ws[1] + ws[2] + sp * 2) * 0.5;
      ctx.fillStyle = STOMP_COLORS.white;
      for (let i = 0; i < pList.length; i++) {
        if (pList[i].a > 0.01) {
          ctx.globalAlpha = pList[i].a;
          ctx.fillText(pList[i].txt, cx, 0);
        }
        cx += ws[i] + sp;
      }
      ctx.restore();

      ctx.restore();
    }

    ctx.restore();
    return;
  }

  // ============================================================================
  // ACT 07A (29.98s–31.18s): Video-Knockout "P-r-o-m-o" + Top-Down Purple Portrait Reveal
  // ============================================================================
  if (t < 31.18) {
    const localT = t - 29.98;
    const promoFs = unit * 0.23;

    const drawTypingPromo = (targetCtx: CanvasRenderingContext2D, color: string) => {
      const letters = ['P', 'r', 'o', 'm', 'o'];
      targetCtx.save();
      targetCtx.translate(w * 0.5, h * 0.5);
      targetCtx.font = `800 ${promoFs}px ${FONT_STACK}`;
      targetCtx.fillStyle = color;
      targetCtx.textBaseline = 'middle';
      targetCtx.textAlign = 'left';

      const totalW = targetCtx.measureText('Promo').width;
      let cx = -totalW * 0.5;
      for (let i = 0; i < letters.length; i++) {
        const ch = letters[i];
        const cw = targetCtx.measureText(ch).width;
        const p = easeOutCubic(progress(t, 29.98 + i * 0.085, 30.1 + i * 0.085));
        if (p > 0.01) {
          targetCtx.save();
          targetCtx.globalAlpha = p;
          targetCtx.translate(cx, (1 - p) * promoFs * 0.22);
          targetCtx.fillText(ch, 0, 0);
          targetCtx.restore();
        }
        cx += cw;
      }
      targetCtx.restore();
    };

    // Base: Lavender matte + live purple overhead footage inside the letters "Promo"
    drawKnockoutWord(ctx, w, h, STOMP_COLORS.lavender, 'purple-overhead', localT, layers, (mctx) => {
      drawTypingPromo(mctx, STOMP_COLORS.violet);
    });

    // 30.38s–30.68s: 2-column staggered top-down curtain revealing full purple portrait + white "Promo"
    if (t >= 30.38) {
      ctx.save();
      if (layers.slitTransitions) {
        buildStaggeredColumnClip(ctx, w, h, t, 30.38, 30.68, 2, 'top-down', 'right-to-left');
        ctx.clip();
      }
      drawPlateOrFallback(ctx, w, h, 'purple-overhead', localT, layers, '#5C33B8');
      drawTypingPromo(ctx, STOMP_COLORS.white);
      ctx.restore();
    }

    ctx.restore();
    return;
  }

  // ============================================================================
  // ACT 07B (31.18s–33.12s): Courtyard Dancer Vertical Slot-Roll ("Modern" -> "clean" -> "dynamic")
  // ============================================================================
  const drawCourtyardWords = (c: CanvasRenderingContext2D, curT: number) => {
    drawPlateOrFallback(c, w, h, 'courtyard-dancer', curT - 31.18, layers, '#282E25');

    const fs = unit * 0.145;
    const rollShift = fs * 1.15;

    if (curT < 31.94) {
      drawCenteredText(c, 'Modern', w * 0.5, h * 0.5, fs, STOMP_COLORS.white, 700, 1, 1);
    } else if (curT < 32.1) {
      const p = easeInOutCubic(progress(curT, 31.94, 32.1));
      drawCenteredText(c, 'Modern', w * 0.5, h * 0.5 - p * rollShift, fs, STOMP_COLORS.white, 700, 1 - p, 1);
      drawCenteredText(c, 'clean', w * 0.5, h * 0.5 + (1 - p) * rollShift, fs, STOMP_COLORS.white, 700, p, 1);
    } else if (curT < 32.6) {
      drawCenteredText(c, 'clean', w * 0.5, h * 0.5, fs, STOMP_COLORS.white, 700, 1, 1);
    } else if (curT < 32.76) {
      const p = easeInOutCubic(progress(curT, 32.6, 32.76));
      drawCenteredText(c, 'clean', w * 0.5, h * 0.5 - p * rollShift, fs, STOMP_COLORS.white, 700, 1 - p, 1);
      drawCenteredText(c, 'dynamic', w * 0.5, h * 0.5 + (1 - p) * rollShift, fs, STOMP_COLORS.white, 700, p, 1);
    } else {
      drawCenteredText(c, 'dynamic', w * 0.5, h * 0.5, fs, STOMP_COLORS.white, 700, 1, 1);
    }
  };

  if (t < 33.12) {
    drawCourtyardWords(ctx, t);
    ctx.restore();
    return;
  }

  // ============================================================================
  // ACT 08A (33.12s–33.84s): Horizontal Slit Split #6 ("dynamic" -> Electric Violet "Design.")
  // ============================================================================
  if (t < 33.84) {
    const slitP = progress(t, 33.12, 33.52);
    renderHorizontalSlitTransition(
      ctx,
      w,
      h,
      slitP,
      (c) => drawCourtyardWords(c, t),
      (c) => drawDesignVioletScene(c, w, h, Math.max(0, t - 33.24), layers),
      layers.slitTransitions
    );
    ctx.restore();
    return;
  }

  // ============================================================================
  // ACT 08B (33.84s–36.28s): Horizontal Slit Split #7 ("Design." -> Boardwalk Stomp Finale)
  // ============================================================================
  if (t < 36.28) {
    const slitP = progress(t, 33.84, 34.24);
    renderHorizontalSlitTransition(
      ctx,
      w,
      h,
      slitP,
      (c) => drawDesignVioletScene(c, w, h, 0.72, layers),
      (c) => drawBoardwalkScene(c, w, h, t, layers),
      layers.slitTransitions
    );
    ctx.restore();
    return;
  }

  // ============================================================================
  // ACT 08C (36.28s–39.24s): Crisp Midnight-Obsidian Endcard Brand Lockup
  // ============================================================================
  drawEndcardBrand(ctx, w, h, copy.brandMark, t - 36.28);
  ctx.restore();
}
