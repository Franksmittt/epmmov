export type CinemaPlateId =
  | 'aerial-city'
  | 'riverside-cyclist'
  | 'macro-portrait'
  | 'purple-marina'
  | 'orange-dancer'
  | 'neon-diamond'
  | 'roller-palms'
  | 'arcade-dancer'
  | 'purple-ink'
  | 'sky-climber'
  | 'neon-club'
  | 'ruby-sunglasses'
  | 'purple-overhead'
  | 'courtyard-dancer'
  | 'boardwalk-sunset';

function hash01(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function drawVignette(ctx: CanvasRenderingContext2D, w: number, h: number, strength = 0.35) {
  const g = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(2,1,10,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

/**
 * Renders 15 distinct, animated procedural cinema plates matched 1:1 in lighting,
 * color grading, camera drift, and silhouette composition to the Dynamic Stomp Opener.
 */
export function drawCinemaPlate(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  plate: CinemaPlateId,
  localTime: number,
  filmGrade: boolean
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();

  switch (plate) {
    case 'aerial-city': {
      // Shot 01 (2.25s–4.25s): Golden-hour hazy aerial cityscape with distant hills & sunlit mid-rises
      const zoom = 1 + localTime * 0.032;
      ctx.translate(w * 0.5, h * 0.5);
      ctx.scale(zoom, zoom);
      ctx.translate(-w * 0.5 - localTime * w * 0.008, -h * 0.5);

      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.5);
      sky.addColorStop(0, '#D4B697');
      sky.addColorStop(0.55, '#B29682');
      sky.addColorStop(1, '#796E6C');
      ctx.fillStyle = sky;
      ctx.fillRect(-w * 0.1, -h * 0.1, w * 1.2, h * 1.2);

      // Distant hazy mountain ridges
      ctx.fillStyle = '#4B5057';
      ctx.beginPath();
      ctx.moveTo(-w * 0.05, h * 0.35);
      for (let i = 0; i <= 14; i++) {
        const px = (i / 14) * w * 1.1 - w * 0.05;
        const py = h * (0.24 + Math.sin(i * 0.9 + 0.4) * 0.045 + hash01(i * 7) * 0.02);
        ctx.lineTo(px, py);
      }
      ctx.lineTo(w * 1.1, h * 0.55);
      ctx.lineTo(-w * 0.05, h * 0.55);
      ctx.closePath();
      ctx.fill();

      // Golden river curve on right horizon
      ctx.fillStyle = 'rgba(218,186,149,0.58)';
      ctx.beginPath();
      ctx.ellipse(w * 0.85, h * 0.36, w * 0.22, h * 0.035, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Dark tree canopy base
      ctx.fillStyle = '#2B2B28';
      ctx.fillRect(-w * 0.05, h * 0.38, w * 1.1, h * 0.7);

      // Layered isometric downtown brick & sandstone buildings
      const buildings = [
        { x: 0.02, y: 0.48, bw: 0.14, bh: 0.48, lit: '#C7A98E', side: '#655144' },
        { x: 0.17, y: 0.44, bw: 0.08, bh: 0.5, lit: '#7C5D49', side: '#46342A' },
        { x: 0.25, y: 0.49, bw: 0.11, bh: 0.46, lit: '#D5BB9F', side: '#7A6351' },
        { x: 0.36, y: 0.42, bw: 0.14, bh: 0.52, lit: '#BA9F88', side: '#5C4A3F' },
        { x: 0.47, y: 0.35, bw: 0.12, bh: 0.58, lit: '#DEC4A8', side: '#6D584B' },
        { x: 0.61, y: 0.5, bw: 0.1, bh: 0.44, lit: '#A88A73', side: '#4E3F37' },
        { x: 0.72, y: 0.46, bw: 0.13, bh: 0.48, lit: '#C5A78D', side: '#59493E' },
        { x: 0.86, y: 0.54, bw: 0.14, bh: 0.42, lit: '#8B705D', side: '#3F332D' },
        // Foreground roofs
        { x: 0.08, y: 0.7, bw: 0.17, bh: 0.32, lit: '#7F6656', side: '#3B2F29' },
        { x: 0.27, y: 0.66, bw: 0.16, bh: 0.36, lit: '#AE9078', side: '#524137' },
        { x: 0.52, y: 0.72, bw: 0.18, bh: 0.3, lit: '#8F7462', side: '#40342E' },
        { x: 0.74, y: 0.74, bw: 0.22, bh: 0.28, lit: '#6E5A4F', side: '#342925' },
      ];

      for (let idx = 0; idx < buildings.length; idx++) {
        const b = buildings[idx];
        const bx = b.x * w;
        const by = b.y * h;
        const bw = b.bw * w;
        const bh = b.bh * h;
        // Front sunlit face
        ctx.fillStyle = b.lit;
        ctx.fillRect(bx, by, bw * 0.68, bh);
        // Right shaded side
        ctx.fillStyle = b.side;
        ctx.fillRect(bx + bw * 0.68, by + bh * 0.02, bw * 0.32, bh);
        // Roof highlight strip
        ctx.fillStyle = 'rgba(255,232,204,0.28)';
        ctx.fillRect(bx, by, bw * 0.68, h * 0.012);
        // Window grid
        ctx.fillStyle = 'rgba(35,28,24,0.52)';
        const cols = 4;
        const rows = 9;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const wx = bx + bw * 0.07 + c * (bw * 0.14);
            const wy = by + h * 0.025 + r * (h * 0.036);
            if (wy < h) {
              ctx.fillRect(wx, wy, bw * 0.08, h * 0.018);
            }
          }
        }
      }

      // Warm golden atmospheric sun haze from upper right
      const sun = ctx.createRadialGradient(w * 0.82, h * 0.18, 0, w * 0.82, h * 0.18, w * 0.65);
      sun.addColorStop(0, 'rgba(255,214,158,0.34)');
      sun.addColorStop(1, 'rgba(255,214,158,0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, w, h);
      break;
    }

    case 'riverside-cyclist': {
      // Shot 02 (5.00s–6.22s): Cool overcast brutalist facade + pine treeline + iron river railing + cyclist
      const panX = -localTime * w * 0.06;
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#B5B4B0');
      bg.addColorStop(0.55, '#8F8E8A');
      bg.addColorStop(1, '#3B423F');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Architectural apartment facade in upper half
      ctx.save();
      ctx.translate(panX * 0.35, 0);
      for (let i = -1; i < 6; i++) {
        const bx = i * w * 0.24;
        ctx.fillStyle = i % 2 === 0 ? '#A5A39D' : '#96948E';
        ctx.fillRect(bx, h * 0.04, w * 0.22, h * 0.45);
        ctx.fillStyle = 'rgba(42,46,48,0.42)';
        for (let r = 0; r < 6; r++) {
          for (let c = 0; c < 4; c++) {
            ctx.fillRect(bx + w * 0.018 + c * w * 0.048, h * 0.07 + r * h * 0.062, w * 0.032, h * 0.036);
          }
        }
      }
      ctx.restore();

      // Pine tree silhouettes along embankment
      ctx.save();
      ctx.translate(panX * 0.6, 0);
      ctx.fillStyle = '#202A24';
      for (let i = -1; i < 16; i++) {
        const tx = i * w * 0.095;
        const th = h * (0.2 + hash01(i * 11) * 0.14);
        ctx.beginPath();
        ctx.moveTo(tx, h * 0.56 - th);
        ctx.lineTo(tx - w * 0.045, h * 0.58);
        ctx.lineTo(tx + w * 0.045, h * 0.58);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Dark shimmering river water
      const water = ctx.createLinearGradient(0, h * 0.56, 0, h);
      water.addColorStop(0, '#2B3332');
      water.addColorStop(1, '#1A2020');
      ctx.fillStyle = water;
      ctx.fillRect(0, h * 0.56, w, h * 0.44);

      // Diagonal wrought-iron railing lattice
      ctx.save();
      ctx.translate(panX, 0);
      ctx.strokeStyle = '#15181A';
      ctx.lineWidth = Math.max(2, h * 0.008);
      ctx.beginPath();
      ctx.moveTo(-w * 0.2, h * 0.58);
      ctx.lineTo(w * 1.4, h * 0.63);
      ctx.moveTo(-w * 0.2, h * 0.94);
      ctx.lineTo(w * 1.4, h * 0.99);
      ctx.stroke();

      ctx.lineWidth = Math.max(1.5, h * 0.0045);
      for (let x = -w * 0.2; x < w * 1.4; x += w * 0.045) {
        ctx.beginPath();
        ctx.moveTo(x, h * 0.59);
        ctx.lineTo(x + w * 0.045, h * 0.96);
        ctx.moveTo(x + w * 0.045, h * 0.59);
        ctx.lineTo(x, h * 0.96);
        ctx.stroke();
      }
      ctx.restore();

      // Stylized cyclist silhouette in oversized black hoodie riding left
      const cx = w * (0.64 - localTime * 0.045);
      const cy = h * 0.52;
      ctx.save();
      ctx.translate(cx, cy);
      // Hooded torso
      ctx.fillStyle = '#141518';
      ctx.beginPath();
      ctx.moveTo(-w * 0.06, -h * 0.16);
      ctx.quadraticCurveTo(w * 0.08, -h * 0.18, w * 0.14, h * 0.12);
      ctx.lineTo(w * 0.04, h * 0.32);
      ctx.lineTo(-w * 0.05, h * 0.26);
      ctx.closePath();
      ctx.fill();
      // Profile head & warm hair highlight
      ctx.fillStyle = '#D9B99F';
      ctx.beginPath();
      ctx.arc(-w * 0.045, -h * 0.23, h * 0.072, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9B7D63';
      ctx.beginPath();
      ctx.arc(-w * 0.015, -h * 0.255, h * 0.072, -Math.PI * 0.6, Math.PI * 0.55);
      ctx.fill();
      // Handlebars
      ctx.strokeStyle = '#2A2D31';
      ctx.lineWidth = Math.max(3, h * 0.01);
      ctx.beginPath();
      ctx.moveTo(-w * 0.11, h * 0.24);
      ctx.lineTo(-w * 0.09, h * 0.48);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'macro-portrait': {
      // Shot 03 (7.32s–8.42s): Warm golden-lit editorial close-up portrait eyes & soft curls
      const zoom = 1.0 + localTime * 0.05;
      ctx.translate(w * 0.56, h * 0.48);
      ctx.scale(zoom, zoom);
      ctx.translate(-w * 0.56, -h * 0.48);

      // Soft warm skin luminosity canvas
      const skin = ctx.createRadialGradient(w * 0.62, h * 0.46, w * 0.04, w * 0.58, h * 0.5, w * 0.62);
      skin.addColorStop(0, '#E8C4A9');
      skin.addColorStop(0.5, '#C79678');
      skin.addColorStop(1, '#583A2C');
      ctx.fillStyle = skin;
      ctx.fillRect(0, 0, w, h);

      // Soft sculpted cheek shadow & nose bridge highlight
      const bridge = ctx.createLinearGradient(w * 0.64, h * 0.3, w * 0.74, h * 0.75);
      bridge.addColorStop(0, 'rgba(255,235,218,0.42)');
      bridge.addColorStop(1, 'rgba(130,84,60,0.2)');
      ctx.fillStyle = bridge;
      ctx.beginPath();
      ctx.ellipse(w * 0.7, h * 0.58, w * 0.05, h * 0.22, -0.08, 0, Math.PI * 2);
      ctx.fill();

      // Expressive soft-focus hazel-slate eyes with crisp studio catchlights
      const drawEye = (ex: number, ey: number, scale: number) => {
        ctx.save();
        ctx.translate(ex, ey);
        ctx.scale(scale, scale);
        // Upper lid crease shadow
        ctx.fillStyle = 'rgba(72,44,34,0.45)';
        ctx.beginPath();
        ctx.ellipse(0, -h * 0.02, w * 0.082, h * 0.055, 0, 0, Math.PI * 2);
        ctx.fill();
        // Sclera
        ctx.fillStyle = '#EAE4E0';
        ctx.beginPath();
        ctx.ellipse(0, 0, w * 0.072, h * 0.044, 0, 0, Math.PI * 2);
        ctx.fill();
        // Iris
        const iris = ctx.createRadialGradient(0, 0, h * 0.005, 0, 0, h * 0.042);
        iris.addColorStop(0, '#1D2126');
        iris.addColorStop(0.45, '#4A544B');
        iris.addColorStop(0.85, '#686A5B');
        iris.addColorStop(1, '#252626');
        ctx.fillStyle = iris;
        ctx.beginPath();
        ctx.arc(0, 0, h * 0.042, 0, Math.PI * 2);
        ctx.fill();
        // Pupil
        ctx.fillStyle = '#0D0E12';
        ctx.beginPath();
        ctx.arc(0, 0, h * 0.02, 0, Math.PI * 2);
        ctx.fill();
        // Crisp window catchlight
        ctx.fillStyle = 'rgba(255,252,248,0.88)';
        ctx.beginPath();
        ctx.ellipse(-h * 0.015, -h * 0.014, h * 0.011, h * 0.008, -0.3, 0, Math.PI * 2);
        ctx.fill();
        // Brow arch
        ctx.strokeStyle = 'rgba(74,48,34,0.75)';
        ctx.lineWidth = h * 0.028;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-w * 0.085, -h * 0.11);
        ctx.quadraticCurveTo(0, -h * 0.145, w * 0.085, -h * 0.1);
        ctx.stroke();
        ctx.restore();
      };

      drawEye(w * 0.58, h * 0.28, 1.0);
      drawEye(w * 0.87, h * 0.25, 0.96);

      // Soft warm lip hint at bottom right
      ctx.fillStyle = 'rgba(155,88,74,0.55)';
      ctx.beginPath();
      ctx.ellipse(w * 0.72, h * 0.86, w * 0.095, h * 0.038, -0.05, 0, Math.PI * 2);
      ctx.fill();

      // Sunlit golden-brown curls framing left side
      for (let i = 0; i < 24; i++) {
        const cx = w * (0.04 + hash01(i * 5) * 0.28);
        const cy = h * (hash01(i * 13) * 1.05);
        const rad = h * (0.06 + hash01(i * 19) * 0.08);
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(232,196,154,0.48)' : 'rgba(92,62,42,0.52)';
        ctx.lineWidth = h * 0.022;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0.2, Math.PI * 1.4);
        ctx.stroke();
      }
      break;
    }

    case 'purple-marina': {
      // Shot 04 (8.40s–10.18s): Purple-duotone Marina Bay skyline & elevated expressway
      const pan = localTime * w * 0.022;
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#9B7CE3');
      sky.addColorStop(0.42, '#6A44B8');
      sky.addColorStop(0.7, '#3D1E78');
      sky.addColorStop(1, '#1B0B3B');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Financial district skyscrapers silhouette
      ctx.save();
      ctx.translate(-pan * 0.35, 0);
      const towers = [
        [0.34, 0.14, 0.055],
        [0.4, 0.08, 0.065],
        [0.47, 0.18, 0.05],
        [0.54, 0.06, 0.072],
        [0.62, 0.15, 0.06],
        [0.7, 0.09, 0.068],
        [0.79, 0.12, 0.058],
        [0.86, 0.04, 0.075],
      ];
      for (let i = 0; i < towers.length; i++) {
        const [tx, ty, tw] = towers[i];
        ctx.fillStyle = i % 2 === 0 ? '#24104C' : '#321866';
        ctx.fillRect(tx * w, ty * h, tw * w, h * 0.56);
        ctx.fillStyle = 'rgba(182,152,255,0.22)';
        for (let r = 0; r < 14; r++) {
          ctx.fillRect(tx * w + tw * w * 0.12, ty * h + r * h * 0.032 + h * 0.02, tw * w * 0.76, h * 0.01);
        }
      }
      ctx.restore();

      // Iconic curved ribbed convention roof on left
      ctx.fillStyle = '#4B288E';
      ctx.beginPath();
      ctx.moveTo(-w * 0.05, h * 0.62);
      ctx.quadraticCurveTo(w * 0.18, h * 0.34, w * 0.42, h * 0.56);
      ctx.lineTo(w * 0.42, h * 0.68);
      ctx.lineTo(-w * 0.05, h * 0.68);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(196,174,255,0.45)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 9; i++) {
        const rx = w * (0.02 + i * 0.044);
        ctx.beginPath();
        ctx.moveTo(rx, h * 0.46 + Math.abs(i - 4) * h * 0.015);
        ctx.lineTo(rx - w * 0.03, h * 0.64);
        ctx.stroke();
      }

      // Lotus dome silhouette on right
      ctx.fillStyle = '#5D35A8';
      for (let p = -2; p <= 2; p++) {
        ctx.beginPath();
        ctx.ellipse(w * 0.88 + p * w * 0.028, h * 0.52, w * 0.024, h * 0.09, p * 0.25, 0, Math.PI * 2);
        ctx.fill();
      }

      // Elevated multi-lane diagonal highway + moving traffic dots
      ctx.fillStyle = '#2B1357';
      ctx.beginPath();
      ctx.moveTo(-w * 0.05, h * 0.64);
      ctx.lineTo(w * 1.05, h * 0.92);
      ctx.lineTo(w * 1.05, h * 1.08);
      ctx.lineTo(-w * 0.05, h * 0.86);
      ctx.closePath();
      ctx.fill();

      // Road lane stripes
      ctx.strokeStyle = 'rgba(202,180,255,0.45)';
      ctx.lineWidth = Math.max(1.5, h * 0.004);
      for (let lane = 0; lane < 3; lane++) {
        ctx.beginPath();
        ctx.moveTo(-w * 0.05, h * (0.69 + lane * 0.055));
        ctx.lineTo(w * 1.05, h * (0.96 + lane * 0.055));
        ctx.stroke();
      }
      // Animated vehicles moving along highway
      for (let c = 0; c < 10; c++) {
        const prog = (hash01(c * 23) + localTime * (0.14 + (c % 3) * 0.04)) % 1;
        const cx = prog * w * 1.1 - w * 0.05;
        const lane = c % 3;
        const cy = h * (0.68 + lane * 0.055) + prog * h * 0.27;
        ctx.fillStyle = c % 2 === 0 ? '#E3D4FF' : '#9B7CE3';
        ctx.fillRect(cx, cy, w * 0.022, h * 0.015);
      }
      break;
    }

    case 'orange-dancer': {
      // Shot 05 (10.78s–11.95s): Sunlit limestone colonnade & neon-orange long-sleeve dancer
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#D4C1AA');
      bg.addColorStop(0.5, '#C0A991');
      bg.addColorStop(1, '#947E6A');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Perspective stone columns
      const colXs = [0.04, 0.2, 0.74, 0.88];
      for (const cx of colXs) {
        const g = ctx.createLinearGradient(cx * w, 0, (cx + 0.1) * w, 0);
        g.addColorStop(0, '#EAE0D2');
        g.addColorStop(0.6, '#BBA68F');
        g.addColorStop(1, '#786655');
        ctx.fillStyle = g;
        ctx.fillRect(cx * w, 0, w * 0.1, h * 0.78);
      }
      // Sunlit perspective stone plaza floor
      ctx.fillStyle = '#DDD0C0';
      ctx.fillRect(0, h * 0.75, w, h * 0.25);
      ctx.strokeStyle = 'rgba(120,100,82,0.35)';
      ctx.lineWidth = 1.5;
      for (let i = -4; i <= 4; i++) {
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + i * w * 0.08, h * 0.75);
        ctx.lineTo(w * 0.5 + i * w * 0.24, h);
        ctx.stroke();
      }

      // Rhythmic neon-orange dancer silhouette moving on the beat
      const groove = Math.sin(localTime * 6.5);
      const dx = w * (0.49 + groove * 0.015);
      const dy = h * (0.56 + Math.abs(groove) * 0.012);
      ctx.save();
      ctx.translate(dx, dy);
      // Warm neon-orange top (#FF6418)
      const topGrad = ctx.createLinearGradient(-w * 0.12, -h * 0.1, w * 0.12, h * 0.45);
      topGrad.addColorStop(0, '#FF7B24');
      topGrad.addColorStop(0.5, '#FF5410');
      topGrad.addColorStop(1, '#D83B08');
      ctx.fillStyle = topGrad;
      ctx.beginPath();
      ctx.moveTo(-w * 0.08, -h * 0.12);
      ctx.quadraticCurveTo(w * 0.09, -h * 0.16, w * 0.15, h * 0.48);
      ctx.lineTo(-w * 0.14, h * 0.48);
      ctx.closePath();
      ctx.fill();
      // Expressive waving arm
      ctx.strokeStyle = '#FF6218';
      ctx.lineWidth = w * 0.048;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w * 0.07, -h * 0.02);
      ctx.quadraticCurveTo(w * 0.14, h * 0.18, w * (0.04 + groove * 0.08), h * 0.25);
      ctx.stroke();
      // Hair & head
      ctx.fillStyle = '#4A2F20';
      ctx.beginPath();
      ctx.ellipse(-w * 0.01, -h * 0.26, w * 0.09, h * 0.17, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#D9A98A';
      ctx.beginPath();
      ctx.ellipse(w * 0.015, -h * 0.26, w * 0.056, h * 0.115, 0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'neon-diamond': {
      // Shot 06 (15.18s–15.92s): Symmetrical dark studio with blazing warm-gold & neon-pink X tubes
      ctx.fillStyle = '#1E1A22';
      ctx.fillRect(0, 0, w, h);

      // Subtle atmospheric wall glow
      const pulse = 0.85 + Math.sin(localTime * 14) * 0.15;
      const amb = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, w * 0.55);
      amb.addColorStop(0, `rgba(255,155,190,${0.22 * pulse})`);
      amb.addColorStop(0.6, `rgba(180,110,95,${0.12 * pulse})`);
      amb.addColorStop(1, 'rgba(18,14,22,0)');
      ctx.fillStyle = amb;
      ctx.fillRect(0, 0, w, h);

      // Symmetrical LED neon diamond tubes
      const drawTube = (x1: number, y1: number, x2: number, y2: number, glow: string) => {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.shadowColor = glow;
        ctx.shadowBlur = h * 0.075;
        ctx.strokeStyle = glow;
        ctx.lineWidth = h * 0.022;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        ctx.shadowBlur = h * 0.02;
        ctx.strokeStyle = '#FFFDF9';
        ctx.lineWidth = h * 0.009;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
      };

      const cx = w * 0.5;
      const cy = h * 0.5;
      const dx = w * 0.34;
      const dy = h * 0.54;

      // Center diamond X tubes
      drawTube(cx, -h * 0.04, cx - dx, cy, '#FFE3BC');
      drawTube(cx, -h * 0.04, cx + dx, cy, '#FFE3BC');
      drawTube(cx - dx, cy, cx, h * 1.04, '#FF68BC');
      drawTube(cx + dx, cy, cx, h * 1.04, '#FF68BC');
      // Outer flanking chevrons
      drawTube(cx - dx, cy, cx - dx * 2, -h * 0.04, '#FF68BC');
      drawTube(cx + dx, cy, cx + dx * 2, -h * 0.04, '#FF68BC');
      drawTube(cx - dx, cy, cx - dx * 2, h * 1.04, '#FFE3BC');
      drawTube(cx + dx, cy, cx + dx * 2, h * 1.04, '#FFE3BC');

      // Centered dancer silhouette with arms outstretched into the diamond
      ctx.save();
      ctx.translate(cx, h * 0.52);
      ctx.fillStyle = '#0D0B12';
      // Head
      ctx.beginPath();
      ctx.arc(0, -h * 0.24, h * 0.068, 0, Math.PI * 2);
      ctx.fill();
      // Torso & trousers
      ctx.beginPath();
      ctx.moveTo(-w * 0.045, -h * 0.14);
      ctx.lineTo(w * 0.045, -h * 0.14);
      ctx.lineTo(w * 0.072, h * 0.52);
      ctx.lineTo(-w * 0.072, h * 0.52);
      ctx.closePath();
      ctx.fill();
      // Outstretched arms
      ctx.strokeStyle = '#D9B199';
      ctx.lineWidth = h * 0.042;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-w * 0.04, -h * 0.11);
      ctx.lineTo(-w * 0.22, -h * 0.01 - Math.sin(localTime * 5) * h * 0.02);
      ctx.moveTo(w * 0.04, -h * 0.11);
      ctx.lineTo(w * 0.22, -h * 0.01 - Math.sin(localTime * 5) * h * 0.02);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'roller-palms': {
      // Shot 07 (19.05s–20.22s): California sunset sky, silhouetted fan palms & roller skaters
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
      sky.addColorStop(0, '#BCC8D8');
      sky.addColorStop(0.65, '#DEDAD2');
      sky.addColorStop(1, '#E6CDB8');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h * 0.72);

      // Asphalt skate court
      const court = ctx.createLinearGradient(0, h * 0.7, 0, h);
      court.addColorStop(0, '#4E545B');
      court.addColorStop(1, '#30343B');
      ctx.fillStyle = court;
      ctx.fillRect(0, h * 0.7, w, h * 0.3);

      // Silhouetted tall California fan palms
      const palms = [0.22, 0.34, 0.44, 0.51, 0.57, 0.68, 0.75];
      for (let i = 0; i < palms.length; i++) {
        const px = palms[i] * w;
        const topY = h * (0.08 + (i % 3) * 0.09);
        ctx.strokeStyle = '#3C3938';
        ctx.lineWidth = w * 0.008;
        ctx.beginPath();
        ctx.moveTo(px, h * 0.71);
        ctx.quadraticCurveTo(px + w * 0.01, h * 0.4, px, topY);
        ctx.stroke();
        // Palm fronds
        ctx.fillStyle = '#313231';
        for (let f = 0; f < 7; f++) {
          const ang = (f / 7) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(px + Math.cos(ang) * w * 0.025, topY + Math.sin(ang) * h * 0.03, w * 0.03, h * 0.01, ang, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Stylized roller skater silhouettes gliding right-to-left
      const glide = localTime * w * 0.04;
      const skaters = [
        { x: 0.19, y: 0.46, s: 1.15 },
        { x: 0.44, y: 0.56, s: 0.88 },
        { x: 0.67, y: 0.55, s: 0.92 },
      ];
      for (const sk of skaters) {
        ctx.save();
        ctx.translate(sk.x * w + glide * 0.35, sk.y * h);
        ctx.scale(sk.s, sk.s);
        ctx.fillStyle = '#1E2025';
        ctx.beginPath();
        ctx.arc(0, -h * 0.16, h * 0.042, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#2B2524';
        ctx.lineWidth = h * 0.036;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -h * 0.12);
        ctx.lineTo(-w * 0.02, h * 0.08);
        ctx.lineTo(-w * 0.06, h * 0.25);
        ctx.moveTo(-w * 0.02, h * 0.08);
        ctx.lineTo(w * 0.08, h * 0.18);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 'arcade-dancer': {
      // Shot 08 (20.15s–21.45s): Warm sandstone arcade corridor & monochrome popping street dancer
      ctx.fillStyle = '#C7C1B5';
      ctx.fillRect(0, 0, w, h);

      // Left warm sandstone architectural facade receding to vanishing point
      ctx.fillStyle = '#B8AD9B';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w * 0.38, h * 0.36);
      ctx.lineTo(w * 0.38, h * 0.68);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Arcade pillars
      for (let i = 0; i < 4; i++) {
        const px = w * (0.04 + i * 0.085);
        const top = h * (0.04 + i * 0.08);
        ctx.fillStyle = '#6A6154';
        ctx.fillRect(px, top, w * 0.028, h - top * 1.8);
      }

      // Right park greenery
      ctx.fillStyle = '#4B573A';
      ctx.beginPath();
      ctx.moveTo(w, 0);
      ctx.lineTo(w * 0.66, h * 0.4);
      ctx.lineTo(w * 0.66, h * 0.65);
      ctx.lineTo(w, h * 0.72);
      ctx.closePath();
      ctx.fill();

      // Perspective tiled stone floor
      ctx.fillStyle = '#9D978C';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(w * 0.38, h * 0.66);
      ctx.lineTo(w * 0.72, h * 0.66);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Street dancer popping center-frame
      const pop = Math.sin(localTime * 9.5);
      ctx.save();
      ctx.translate(w * 0.54, h * 0.54);
      ctx.fillStyle = '#15161B';
      // Head
      ctx.beginPath();
      ctx.arc(pop * w * 0.012, -h * 0.28, h * 0.055, 0, Math.PI * 2);
      ctx.fill();
      // Black crop top + wide joggers
      ctx.beginPath();
      ctx.moveTo(-w * 0.045, -h * 0.2);
      ctx.lineTo(w * 0.045, -h * 0.2);
      ctx.lineTo(w * 0.068, h * 0.14);
      ctx.lineTo(w * 0.1, h * 0.38);
      ctx.lineTo(w * 0.03, h * 0.38);
      ctx.lineTo(0, h * 0.14);
      ctx.lineTo(-w * 0.03, h * 0.38);
      ctx.lineTo(-w * 0.1, h * 0.38);
      ctx.lineTo(-w * 0.068, h * 0.14);
      ctx.closePath();
      ctx.fill();
      // White sneakers
      ctx.fillStyle = '#F2F2F5';
      ctx.fillRect(-w * 0.105, h * 0.36, w * 0.07, h * 0.04);
      ctx.fillRect(w * 0.035, h * 0.36, w * 0.07, h * 0.04);
      ctx.restore();
      break;
    }

    case 'purple-ink': {
      // Shot 09 (21.30s–22.65s): Macro billowing velvety violet-lavender fluid ink cloud
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.05, w * 0.5, h * 0.5, w * 0.72);
      bg.addColorStop(0, '#E8D5FF');
      bg.addColorStop(0.55, '#C49BE8');
      bg.addColorStop(1, '#582F8A');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Multi-layered billowing ink petals expanding organically
      const bloom = 1 + localTime * 0.22;
      ctx.save();
      ctx.translate(w * 0.5, h * 0.54);
      ctx.scale(bloom, bloom);

      const palettes = [
        ['#361460', '#5E2B9A'],
        ['#6C38AD', '#9F6CE0'],
        ['#9966D8', '#D8BAFC'],
        ['#BD92F2', '#F0E2FF'],
      ];

      for (let layer = 0; layer < 4; layer++) {
        const count = 14;
        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2 + layer * 0.45 + localTime * (layer % 2 === 0 ? 0.14 : -0.1);
          const dist = w * (0.08 + layer * 0.075 + hash01(i * 17 + layer * 31) * 0.14);
          const px = Math.cos(ang) * dist * 1.25;
          const py = Math.sin(ang) * dist * 0.85;
          const rad = h * (0.14 + hash01(i * 7 + layer * 19) * 0.15);

          const g = ctx.createRadialGradient(px - rad * 0.28, py - rad * 0.28, rad * 0.08, px, py, rad);
          g.addColorStop(0, palettes[layer][1]);
          g.addColorStop(0.65, palettes[layer][0]);
          g.addColorStop(1, 'rgba(42,16,74,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(px, py, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      break;
    }

    case 'sky-climber': {
      // Shot 10 (22.55s–23.80s): Crisp cobalt-cerulean sky & bold chrome climbing bars
      const sky = ctx.createLinearGradient(0, 0, w, h);
      sky.addColorStop(0, '#2B77C9');
      sky.addColorStop(0.55, '#549DE4');
      sky.addColorStop(1, '#9CC9F2');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Soft cirrus cloud streaks
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.ellipse(
          w * (0.15 + i * 0.16) + localTime * w * 0.015,
          h * (0.2 + (i % 3) * 0.22),
          w * 0.22,
          h * 0.045,
          -0.25,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      // Editorial dark trenchcoat figure looking down from upper left
      ctx.save();
      ctx.translate(w * 0.44, h * 0.34);
      ctx.fillStyle = '#13161E';
      ctx.beginPath();
      ctx.moveTo(-w * 0.22, h * 0.45);
      ctx.quadraticCurveTo(-w * 0.14, -h * 0.12, w * 0.12, -h * 0.04);
      ctx.lineTo(w * 0.28, h * 0.48);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#D5A78A';
      ctx.beginPath();
      ctx.arc(-w * 0.06, -h * 0.16, h * 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Foreground tubular chrome jungle-gym bars
      const drawTubeBar = (x1: number, y1: number, x2: number, y2: number, lw: number) => {
        ctx.strokeStyle = '#4B5B6B';
        ctx.lineWidth = lw;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.strokeStyle = '#D6E2EE';
        ctx.lineWidth = lw * 0.35;
        ctx.beginPath();
        ctx.moveTo(x1 - lw * 0.15, y1 - lw * 0.15);
        ctx.lineTo(x2 - lw * 0.15, y2 - lw * 0.15);
        ctx.stroke();
      };

      const shift = localTime * w * 0.018;
      drawTubeBar(-w * 0.05 + shift, h * 0.42, w * 0.72 + shift, h * 1.05, h * 0.045);
      drawTubeBar(w * 0.05 + shift, h * 1.05, w * 0.62 + shift, h * 0.35, h * 0.042);
      drawTubeBar(w * 0.15 + shift, h * 0.74, w * 0.85 + shift, h * 0.56, h * 0.036);
      break;
    }

    case 'neon-club': {
      // Shot 11 (24.75s–26.25s): Nocturnal club with intense electric cyan left & crimson right rim light
      ctx.fillStyle = '#070914';
      ctx.fillRect(0, 0, w, h);

      // Electric cyan volumetric beam from top-left
      const cyan = ctx.createRadialGradient(w * 0.22, h * 0.38, 0, w * 0.28, h * 0.45, w * 0.62);
      cyan.addColorStop(0, 'rgba(0,188,255,0.82)');
      cyan.addColorStop(0.5, 'rgba(0,104,225,0.34)');
      cyan.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cyan;
      ctx.fillRect(0, 0, w, h);

      // Fiery crimson volumetric beam from right
      const red = ctx.createRadialGradient(w * 0.82, h * 0.58, 0, w * 0.78, h * 0.55, w * 0.52);
      red.addColorStop(0, 'rgba(255,34,68,0.75)');
      red.addColorStop(0.5, 'rgba(180,20,52,0.28)');
      red.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = red;
      ctx.fillRect(0, 0, w, h);

      // Club dancer silhouette with glowing cyber goggles
      const tilt = Math.sin(localTime * 3.2) * 0.06;
      ctx.save();
      ctx.translate(w * 0.52, h * 0.62);
      ctx.rotate(tilt);
      // Raised arms silhouette
      ctx.fillStyle = '#0D1222';
      ctx.beginPath();
      ctx.moveTo(-w * 0.28, -h * 0.52);
      ctx.quadraticCurveTo(-w * 0.16, -h * 0.18, -w * 0.14, h * 0.45);
      ctx.lineTo(w * 0.18, h * 0.45);
      ctx.quadraticCurveTo(w * 0.18, -h * 0.16, w * 0.24, -h * 0.52);
      ctx.closePath();
      ctx.fill();
      // Lit shoulders & cyber goggles
      ctx.fillStyle = '#0B162C';
      ctx.beginPath();
      ctx.arc(0, -h * 0.34, h * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7CE8FF';
      ctx.lineWidth = h * 0.016;
      ctx.beginPath();
      ctx.arc(-w * 0.032, -h * 0.36, h * 0.044, 0, Math.PI * 2);
      ctx.arc(w * 0.032, -h * 0.36, h * 0.044, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'ruby-sunglasses': {
      // Shot 12 (28.50s–29.95s): Dark studio with rich ruby-crimson rim glow & retro oval sunglasses
      const zoom = 1 + localTime * 0.045;
      ctx.translate(w * 0.5, h * 0.5);
      ctx.scale(zoom, zoom);
      ctx.translate(-w * 0.5, -h * 0.5);

      ctx.fillStyle = '#180B0D';
      ctx.fillRect(0, 0, w, h);

      // Ruby crimson studio rim glow
      const ruby = ctx.createRadialGradient(w * 0.48, h * 0.46, w * 0.04, w * 0.5, h * 0.5, w * 0.58);
      ruby.addColorStop(0, 'rgba(225,52,68,0.62)');
      ruby.addColorStop(0.55, 'rgba(135,24,38,0.34)');
      ruby.addColorStop(1, 'rgba(18,7,10,0)');
      ctx.fillStyle = ruby;
      ctx.fillRect(0, 0, w, h);

      // Stylized fashion blazer & neck
      ctx.fillStyle = '#DFC6BE';
      ctx.beginPath();
      ctx.moveTo(w * 0.24, h);
      ctx.quadraticCurveTo(w * 0.32, h * 0.68, w * 0.5, h * 0.68);
      ctx.quadraticCurveTo(w * 0.68, h * 0.68, w * 0.76, h);
      ctx.closePath();
      ctx.fill();

      // Warm ruby-tinted editorial face oval
      const face = ctx.createRadialGradient(w * 0.5, h * 0.38, w * 0.02, w * 0.5, h * 0.42, w * 0.22);
      face.addColorStop(0, '#D8826A');
      face.addColorStop(1, '#75332A');
      ctx.fillStyle = face;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.42, w * 0.135, h * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();

      // Iconic chunky cream-olive oval retro sunglasses
      const drawLens = (lx: number) => {
        ctx.fillStyle = '#C9C4A0';
        ctx.beginPath();
        ctx.ellipse(lx, h * 0.36, w * 0.068, h * 0.088, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2B1416';
        ctx.beginPath();
        ctx.ellipse(lx, h * 0.36, w * 0.048, h * 0.06, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,130,130,0.45)';
        ctx.beginPath();
        ctx.ellipse(lx - w * 0.015, h * 0.34, w * 0.014, h * 0.018, -0.4, 0, Math.PI * 2);
        ctx.fill();
      };
      drawLens(w * 0.425);
      drawLens(w * 0.575);
      ctx.fillStyle = '#C9C4A0';
      ctx.fillRect(w * 0.48, h * 0.34, w * 0.04, h * 0.024);
      break;
    }

    case 'purple-overhead': {
      // Shot 13 (30.00s–31.18s): Lush violet-duotone overhead soft-focus dual portrait
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#966DF2');
      bg.addColorStop(0.5, '#7648D8');
      bg.addColorStop(1, '#582DB8');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Soft fabric folds
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(182,154,255,0.22)' : 'rgba(42,16,96,0.22)';
        ctx.beginPath();
        ctx.ellipse(
          w * (0.15 + i * 0.16),
          h * (0.5 + Math.sin(localTime * 1.5 + i) * 0.08),
          w * 0.24,
          h * 0.45,
          0.35,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      // Two stylized dark violet hair & silhouette heads resting center-frame
      const drawHead = (hx: number, hy: number, rot: number) => {
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(rot);
        ctx.fillStyle = '#1E0B42';
        ctx.beginPath();
        ctx.ellipse(0, 0, w * 0.14, h * 0.24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#6A42B8';
        ctx.beginPath();
        ctx.ellipse(0, h * 0.04, w * 0.082, h * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      drawHead(w * 0.36, h * 0.36, 0.35 + localTime * 0.03);
      drawHead(w * 0.64, h * 0.38, -0.35 - localTime * 0.03);
      drawHead(w * 0.46, h * 0.8, 0.12);
      break;
    }

    case 'courtyard-dancer': {
      // Shot 14 (31.18s–33.38s): Dark olive glass curtain-wall facade + sunlit concrete courtyard dancer
      // Glass grid facade
      ctx.fillStyle = '#252B22';
      ctx.fillRect(0, 0, w, h * 0.72);
      ctx.strokeStyle = 'rgba(130,145,118,0.28)';
      ctx.lineWidth = Math.max(1.5, h * 0.004);
      for (let x = 0; x <= w; x += w / 10) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h * 0.72);
        ctx.stroke();
      }
      for (let y = 0; y <= h * 0.72; y += h * 0.14) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      // Subtle reflected foliage in glass
      const refl = ctx.createRadialGradient(w * 0.72, h * 0.26, 0, w * 0.72, h * 0.26, w * 0.38);
      refl.addColorStop(0, 'rgba(145,172,126,0.25)');
      refl.addColorStop(1, 'rgba(37,43,34,0)');
      ctx.fillStyle = refl;
      ctx.fillRect(0, 0, w, h * 0.72);

      // Sunlit light-grey courtyard pavement
      ctx.fillStyle = '#CECEC8';
      ctx.fillRect(0, h * 0.72, w, h * 0.28);

      // Expressive dancer in oversized white tee & denim jeans spinning on the beat
      const spin = Math.sin(localTime * 4.2);
      ctx.save();
      ctx.translate(w * (0.49 + spin * 0.03), h * 0.56);
      // Curly dark hair
      ctx.fillStyle = '#332018';
      ctx.beginPath();
      ctx.arc(0, -h * 0.32, h * 0.085, 0, Math.PI * 2);
      ctx.fill();
      // Crisp white oversized tee + outstretched sleeves
      ctx.fillStyle = '#EFEFF4';
      ctx.beginPath();
      ctx.moveTo(-w * 0.14, -h * 0.2);
      ctx.lineTo(w * 0.14, -h * 0.2);
      ctx.lineTo(w * 0.08, h * 0.04);
      ctx.lineTo(-w * 0.08, h * 0.04);
      ctx.closePath();
      ctx.fill();
      // Denim jeans legs
      ctx.fillStyle = '#627B96';
      ctx.beginPath();
      ctx.moveTo(-w * 0.05, h * 0.04);
      ctx.lineTo(w * 0.05, h * 0.04);
      ctx.lineTo(w * 0.045, h * 0.36);
      ctx.lineTo(-w * 0.015, h * 0.36);
      ctx.lineTo(-w * 0.05, h * 0.24);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'boardwalk-sunset': {
      // Shot 15 (33.95s–36.28s): Crisp coastal blue sky + diagonal sunlit bridge planks & long shadows
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.55);
      sky.addColorStop(0, '#5B8FD6');
      sky.addColorStop(1, '#B8D4F0');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Diagonal concrete & timber bridge decking receding up-right
      ctx.fillStyle = '#B89A88';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.58);
      ctx.lineTo(w, h * 0.14);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Long rhythmic parallel golden-hour railing shadows across the deck
      ctx.strokeStyle = 'rgba(54,32,26,0.58)';
      ctx.lineWidth = w * 0.018;
      for (let i = 0; i < 16; i++) {
        const sx = w * (0.04 + i * 0.075) - localTime * w * 0.015;
        ctx.beginPath();
        ctx.moveTo(sx, h * 1.05);
        ctx.lineTo(sx + w * 0.28, h * 0.22);
        ctx.stroke();
      }

      // White steel guardrail bars along upper-left edge
      ctx.strokeStyle = '#E6ECF4';
      ctx.lineWidth = h * 0.014;
      ctx.beginPath();
      ctx.moveTo(-w * 0.02, h * 0.44);
      ctx.lineTo(w * 0.9, h * 0.06);
      ctx.moveTo(-w * 0.02, h * 0.58);
      ctx.lineTo(w * 0.9, h * 0.2);
      ctx.stroke();

      // Curly-haired figure in black hoodie turning toward camera
      ctx.save();
      ctx.translate(w * (0.47 - localTime * 0.012), h * 0.52);
      ctx.fillStyle = '#111014';
      ctx.beginPath();
      ctx.moveTo(-w * 0.14, h * 0.52);
      ctx.quadraticCurveTo(-w * 0.12, -h * 0.05, 0, -h * 0.1);
      ctx.quadraticCurveTo(w * 0.12, -h * 0.05, w * 0.18, h * 0.52);
      ctx.closePath();
      ctx.fill();
      // Sunlit curly halo hair
      ctx.fillStyle = '#38251C';
      for (let c = 0; c < 14; c++) {
        const ang = (c / 14) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * w * 0.068, -h * 0.26 + Math.sin(ang) * h * 0.11, h * 0.065, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#E2BA9F';
      ctx.beginPath();
      ctx.ellipse(-w * 0.015, -h * 0.25, w * 0.048, h * 0.095, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }
  }

  if (filmGrade) {
    drawVignette(ctx, w, h, 0.28);
  }
  ctx.restore();
}
