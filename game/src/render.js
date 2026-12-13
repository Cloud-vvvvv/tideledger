// All Tideledger art is hand-drawn canvas: waters, angler, species-true fish, HUD and panels.
import { FISH, RARITY_NAMES } from './data-fish.js';
import { ACHIEVEMENTS, BAITS, COMMISSIONS, EXPEDITION_BANDS, LINES, MODES, REELS, RODS, WATERS } from './data-world.js';
import { clamp, expeditionForecast, questProgress } from './engine.js';

export const W = 1280, H = 720, SURFACE_Y = 322;
const INK = '#17303a', PAPER = '#fff8e8', GOLD = '#f2b84b';
export const RARITY_COLORS = ['#b8c4c9', '#7fd48a', '#5fb8e8', '#c98af2', '#ffd94f'];

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function panel(c, x, y, w, h, alpha = 0.92) {
  c.save(); c.globalAlpha = alpha; c.fillStyle = '#10262f'; rr(c, x, y, w, h, 14); c.fill();
  c.globalAlpha = 1; c.strokeStyle = 'rgba(255,232,180,0.55)'; c.lineWidth = 2; rr(c, x, y, w, h, 14); c.stroke(); c.restore();
}
function text(c, str, x, y, size = 16, color = PAPER, align = 'left', weight = 700) {
  c.fillStyle = color; c.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(str, x, y);
}
function shadowText(c, str, x, y, size, color, align = 'left') {
  text(c, str, x + 2, y + 2, size, 'rgba(10,30,40,0.55)', align, 800);
  text(c, str, x, y, size, color, align, 800);
}
export function formatClock(hour) {
  const h = Math.floor(hour), m = Math.floor((hour - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function drawFishShape(c, fish, x, y, len, angle, flip = 1, alpha = 1) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(flip, 1); c.globalAlpha = alpha;
  const hgt = len * 0.36;
  // legends carry their own light: a soft halo that reads even at thumbnail size
  if (fish.rarity === 4 && len > 84 && !fish.silhouette) {
    const halo = c.createRadialGradient(0, 0, len * 0.1, 0, 0, len * 0.72);
    halo.addColorStop(0, 'rgba(255,217,79,0.34)'); halo.addColorStop(1, 'rgba(255,217,79,0)');
    c.fillStyle = halo;
    c.beginPath(); c.ellipse(0, 0, len * 0.72, hgt * 1.25, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,232,150,0.9)';
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, r = len * (0.42 + (i % 3) * 0.13);
      const sx = Math.cos(a) * r, sy = Math.sin(a) * r * 0.42;
      c.beginPath();
      c.moveTo(sx, sy - 6); c.lineTo(sx + 2.2, sy - 2.2); c.lineTo(sx + 6, sy); c.lineTo(sx + 2.2, sy + 2.2);
      c.lineTo(sx, sy + 6); c.lineTo(sx - 2.2, sy + 2.2); c.lineTo(sx - 6, sy); c.lineTo(sx - 2.2, sy - 2.2);
      c.closePath(); c.fill();
    }
  }
  // tail, with fin rays fanning from the peduncle
  c.fillStyle = fish.fin;
  c.beginPath(); c.moveTo(-len * 0.42, 0); c.lineTo(-len * 0.68, -hgt * 0.62);
  c.quadraticCurveTo(-len * 0.56, 0, -len * 0.68, hgt * 0.62); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(20,40,50,0.4)'; c.lineWidth = Math.max(1, len * 0.01);
  for (let i = -2; i <= 2; i++) {
    c.beginPath(); c.moveTo(-len * 0.44, 0);
    c.quadraticCurveTo(-len * 0.58, i * hgt * 0.16, -len * 0.66, i * hgt * 0.27); c.stroke();
  }
  // body
  const grad = c.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  grad.addColorStop(0, fish.body); grad.addColorStop(0.42, fish.body);
  grad.addColorStop(0.78, fish.silhouette ? fish.body : '#ffffff');
  grad.addColorStop(1, fish.silhouette ? fish.body : '#ffffff');
  c.fillStyle = grad;
  c.beginPath();
  c.moveTo(-len * 0.46, 0);
  c.quadraticCurveTo(-len * 0.1, -hgt * 0.62, len * 0.34, -hgt * 0.3);
  c.quadraticCurveTo(len * 0.52, -hgt * 0.08, len * 0.52, 0);
  c.quadraticCurveTo(len * 0.52, hgt * 0.12, len * 0.3, hgt * 0.34);
  c.quadraticCurveTo(-len * 0.12, hgt * 0.6, -len * 0.46, 0);
  c.fill();
  c.strokeStyle = 'rgba(20,40,50,0.35)'; c.lineWidth = Math.max(1, len * 0.012); c.stroke();
  // pattern, clipped to body
  c.save(); c.clip();
  // fine scale texture under every pattern, plus a pale belly sheen (never on silhouettes)
  c.strokeStyle = fish.silhouette ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.28)'; c.lineWidth = Math.max(1, len * 0.008);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 9; i++) {
    c.beginPath();
    c.arc(-len * 0.4 + i * len * 0.105 + (row % 2) * len * 0.05, -hgt * 0.3 + row * hgt * 0.2, len * 0.055, 0.3, 2.8);
    c.stroke();
  }
  if (!fish.silhouette) {
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.beginPath(); c.ellipse(len * 0.02, hgt * 0.34, len * 0.4, hgt * 0.2, 0, 0, 7); c.fill();
  }
  if (fish.pattern === 'stripes') {
    c.fillStyle = fish.fin; c.globalAlpha = alpha * 0.75;
    for (let i = 0; i < 5; i++) { c.save(); c.translate(-len * 0.3 + i * len * 0.16, 0); c.rotate(0.35); c.fillRect(-len * 0.035, -hgt * 0.7, len * 0.07, hgt * 1.4); c.restore(); }
  } else if (fish.pattern === 'stripe') {
    c.fillStyle = fish.fin; c.globalAlpha = alpha * 0.85; c.fillRect(-len * 0.5, -hgt * 0.09, len, hgt * 0.18);
  } else if (fish.pattern === 'spots' || fish.pattern === 'mottle') {
    c.fillStyle = fish.fin; c.globalAlpha = alpha * 0.65;
    for (let i = 0; i < 14; i++) {
      const px = -len * 0.38 + ((i * 37) % 80) / 100 * len * 0.8;
      const py = -hgt * 0.32 + ((i * 53) % 60) / 100 * hgt * 0.64;
      c.beginPath(); c.arc(px, py, len * (0.025 + (i % 3) * 0.012), 0, 7); c.fill();
    }
  } else if (fish.pattern === 'scales' || fish.pattern === 'plates') {
    c.strokeStyle = fish.fin; c.globalAlpha = alpha * 0.6; c.lineWidth = Math.max(1, len * 0.014);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 7; i++) {
      c.beginPath(); c.arc(-len * 0.34 + i * len * 0.13, -hgt * 0.24 + row * hgt * 0.24, len * 0.07, 0.2, 2.9); c.stroke();
    }
  } else if (fish.pattern === 'patches') {
    c.fillStyle = fish.fin; c.globalAlpha = alpha * 0.8;
    [[-0.25, -0.1, 0.16], [0.05, 0.12, 0.2], [0.32, -0.08, 0.13]].forEach(p => {
      c.beginPath(); c.ellipse(len * p[0], hgt * p[1], len * p[2], hgt * 0.3, 0.4, 0, 7); c.fill();
    });
  } else if (fish.pattern === 'lights') {
    for (let i = 0; i < 8; i++) {
      c.fillStyle = fish.fin; c.globalAlpha = alpha;
      c.shadowColor = fish.fin; c.shadowBlur = len * 0.08;
      c.beginPath(); c.arc(-len * 0.36 + i * len * 0.11, hgt * 0.16, Math.max(2, len * 0.028), 0, 7); c.fill();
    }
    c.shadowBlur = 0;
  } else if (fish.pattern === 'moss') {
    c.fillStyle = fish.fin; c.globalAlpha = alpha * 0.8;
    for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-len * 0.3 + i * len * 0.08, -hgt * 0.34, len * 0.055, 0, 7); c.fill(); }
  }
  c.restore();
  // dorsal + pectoral fins, rayed
  c.fillStyle = fish.fin; c.globalAlpha = alpha * 0.95;
  c.beginPath(); c.moveTo(-len * 0.12, -hgt * 0.42); c.quadraticCurveTo(len * 0.08, -hgt * 0.85, len * 0.24, -hgt * 0.34);
  c.quadraticCurveTo(len * 0.02, -hgt * 0.3, -len * 0.12, -hgt * 0.42); c.fill();
  c.beginPath(); c.moveTo(len * 0.08, hgt * 0.18); c.quadraticCurveTo(len * 0.2, hgt * 0.62, len * 0.3, hgt * 0.55);
  c.quadraticCurveTo(len * 0.2, hgt * 0.28, len * 0.08, hgt * 0.18); c.fill();
  c.strokeStyle = 'rgba(20,40,50,0.38)'; c.lineWidth = Math.max(1, len * 0.009);
  for (let i = 0; i < 4; i++) {
    c.beginPath(); c.moveTo(-len * 0.06 + i * len * 0.07, -hgt * 0.4);
    c.lineTo(-len * 0.02 + i * len * 0.07, -hgt * (0.66 - Math.abs(i - 1.5) * 0.08)); c.stroke();
    c.beginPath(); c.moveTo(len * 0.12, hgt * 0.24);
    c.lineTo(len * (0.2 + i * 0.035), hgt * (0.58 - i * 0.03)); c.stroke();
  }
  // lateral line, gill plate sheen
  c.strokeStyle = 'rgba(20,40,50,0.32)'; c.lineWidth = Math.max(1, len * 0.01);
  c.setLineDash([len * 0.035, len * 0.028]);
  c.beginPath(); c.moveTo(-len * 0.44, -hgt * 0.04);
  c.quadraticCurveTo(0, -hgt * 0.12, len * 0.26, -hgt * 0.04); c.stroke(); c.setLineDash([]);
  // gill + eye + mouth
  c.strokeStyle = 'rgba(20,40,50,0.45)'; c.lineWidth = Math.max(1.2, len * 0.016);
  c.beginPath(); c.arc(len * 0.24, 0, hgt * 0.34, -1.1, 1.1); c.stroke();
  c.fillStyle = fish.silhouette ? '#22343e' : '#fff'; c.beginPath(); c.arc(len * 0.38, -hgt * 0.14, Math.max(2.4, len * 0.045), 0, 7); c.fill();
  c.fillStyle = INK; c.beginPath(); c.arc(len * 0.395, -hgt * 0.14, Math.max(1.3, len * 0.026), 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.95)';
  c.beginPath(); c.arc(len * 0.385, -hgt * 0.19, Math.max(1, len * 0.013), 0, 7); c.fill();
  c.fillStyle = 'rgba(20,40,50,0.5)';
  c.beginPath(); c.arc(len * 0.465, -hgt * 0.12, Math.max(1, len * 0.011), 0, 7); c.fill();
  c.strokeStyle = 'rgba(20,40,50,0.6)';
  c.beginPath(); c.arc(len * 0.47, hgt * 0.06, len * 0.045, 0.4, 2.4); c.stroke();
  c.restore();
}

function sunPos(G) {
  if (G.water === 7) return { x: 1080, y: 96, r: 30 };
  const t = clamp((G.hour - 5) / 15, 0, 1);
  return { x: 180 + t * 820, y: Math.max(70, 250 - Math.sin(t * Math.PI) * 175), r: 42 };
}
function drawSky(c, G) {
  const water = WATERS[G.water];
  const grad = c.createLinearGradient(0, 0, 0, SURFACE_Y);
  const dusk = G.hour > 17.5 || G.hour < 6.5;
  grad.addColorStop(0, dusk && G.water !== 7 ? '#7d6aa8' : water.sky[0]);
  grad.addColorStop(1, dusk && G.water !== 7 ? '#f2a56e' : water.sky[1]);
  c.fillStyle = grad; c.fillRect(0, 0, W, SURFACE_Y + 2);
  // sun / moon with halo rings
  const sun = sunPos(G);
  for (const [r, a] of [[sun.r * 2.6, 0.10], [sun.r * 1.8, 0.16], [sun.r * 1.3, 0.22]]) {
    c.fillStyle = water.sun; c.globalAlpha = a;
    c.beginPath(); c.arc(sun.x, sun.y, r, 0, 7); c.fill(); c.globalAlpha = 1;
  }
  c.save(); c.shadowColor = water.sun; c.shadowBlur = 46;
  c.fillStyle = water.sun; c.beginPath(); c.arc(sun.x, sun.y, sun.r, 0, 7); c.fill(); c.restore();
  if (G.water === 7) { // moon craters
    c.fillStyle = 'rgba(180,170,140,0.55)';
    for (const [dx, dy, r] of [[-10, -6, 6], [9, 8, 4.5], [12, -11, 3.4], [-4, 13, 3]]) {
      c.beginPath(); c.arc(sun.x + dx, sun.y + dy, r, 0, 7); c.fill();
    }
  }
  if (G.water === 7 || dusk) {
    c.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 70; i++) { const x = (i * 173) % W, y = (i * 61) % 240; c.fillRect(x, y, i % 5 === 0 ? 3 : 2, 2); }
  }
  // clouds
  c.fillStyle = G.weather === 'Storm' ? 'rgba(70,84,98,0.85)' : 'rgba(255,255,255,0.82)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + G.time * (6 + i * 2)) % (W + 260)) - 130, cy = 58 + (i % 3) * 44;
    c.beginPath();
    c.ellipse(cx, cy, 74, 22, 0, 0, 7); c.ellipse(cx - 44, cy + 8, 48, 16, 0, 0, 7); c.ellipse(cx + 48, cy + 7, 54, 18, 0, 0, 7);
    c.fill();
  }
  // distant shore in three depth layers: far ridge, mist band, mid hills, near shore
  c.fillStyle = water.hill; c.globalAlpha = 0.38;
  c.beginPath(); c.moveTo(0, SURFACE_Y);
  for (let x = 0; x <= W; x += 64) c.lineTo(x, SURFACE_Y - 78 - Math.abs(Math.sin(x * 0.005 + G.water * 3.1)) * 92);
  c.lineTo(W, SURFACE_Y); c.closePath(); c.fill(); c.globalAlpha = 1;
  const mist = c.createLinearGradient(0, SURFACE_Y - 92, 0, SURFACE_Y - 18);
  mist.addColorStop(0, 'rgba(255,248,232,0)'); mist.addColorStop(0.55, 'rgba(255,248,232,0.34)');
  mist.addColorStop(1, 'rgba(255,248,232,0)');
  c.fillStyle = mist; c.fillRect(0, SURFACE_Y - 92, W, 74);
  c.fillStyle = water.hill;
  c.beginPath(); c.moveTo(0, SURFACE_Y);
  for (let x = 0; x <= W; x += 64) c.lineTo(x, SURFACE_Y - 34 - Math.abs(Math.sin(x * 0.008 + G.water * 2)) * 74);
  c.lineTo(W, SURFACE_Y); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,0.16)';
  c.beginPath(); c.moveTo(0, SURFACE_Y);
  for (let x = 0; x <= W; x += 64) c.lineTo(x, SURFACE_Y - 12 - Math.abs(Math.cos(x * 0.01 + G.water)) * 40);
  c.lineTo(W, SURFACE_Y); c.closePath(); c.fill();
  // pine silhouettes scattered on the mid hills
  for (let i = 0; i < 26; i++) {
    const x = 24 + ((i * 173 + G.water * 61) % 1240);
    const base = SURFACE_Y - 20 - Math.abs(Math.sin(x * 0.008 + G.water * 2)) * 58;
    const hgt = 22 + (i % 4) * 7;
    c.fillStyle = G.water === 7 ? 'rgba(90,130,190,0.5)' : 'rgba(34,70,48,0.75)';
    c.beginPath();
    c.moveTo(x, base - hgt); c.lineTo(x - hgt * 0.32, base - hgt * 0.4); c.lineTo(x - hgt * 0.18, base - hgt * 0.4);
    c.lineTo(x - hgt * 0.4, base); c.lineTo(x + hgt * 0.4, base); c.lineTo(x + hgt * 0.18, base - hgt * 0.4);
    c.lineTo(x + hgt * 0.32, base - hgt * 0.4); c.closePath(); c.fill();
  }
  // trees / mangroves / ice / coral silhouettes
  for (let i = 0; i < 14; i++) {
    const x = 40 + i * 94 + (i % 3) * 17, base = SURFACE_Y - 16 - Math.abs(Math.sin(x * 0.008 + G.water * 2)) * 52;
    if (G.water === 6) {
      c.fillStyle = 'rgba(255,255,255,0.92)';
      c.beginPath(); c.moveTo(x - 26, SURFACE_Y); c.lineTo(x, base - 54); c.lineTo(x + 30, SURFACE_Y); c.closePath(); c.fill();
    } else if (G.water === 7) {
      c.strokeStyle = 'rgba(120,160,220,0.5)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x, SURFACE_Y); c.lineTo(x + 8, base - 20); c.stroke();
    } else {
      c.strokeStyle = 'rgba(38,66,44,0.9)'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(x, SURFACE_Y); c.quadraticCurveTo(x + 4, base + 20, x, base); c.stroke();
      c.fillStyle = G.water === 3 ? 'rgba(30,110,76,0.95)' : 'rgba(52,110,66,0.92)';
      c.beginPath(); c.arc(x, base - 12, 24 + (i % 4) * 5, 0, 7); c.arc(x - 18, base, 17, 0, 7); c.arc(x + 18, base, 18, 0, 7); c.fill();
    }
  }
  // birds
  c.strokeStyle = 'rgba(30,50,60,0.7)'; c.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    const bx = ((i * 311 + G.time * 22) % (W + 120)) - 60, by = 92 + i * 26 + Math.sin(G.time * 2 + i) * 6;
    const flap = Math.sin(G.time * 7 + i * 2) * 6;
    c.beginPath(); c.moveTo(bx - 13, by + flap); c.quadraticCurveTo(bx - 4, by - 5, bx, by);
    c.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap); c.stroke();
  }
}

function drawWater(c, G) {
  const water = WATERS[G.water];
  const grad = c.createLinearGradient(0, SURFACE_Y, 0, H);
  grad.addColorStop(0, water.water[0]); grad.addColorStop(0.35, water.water[1]); grad.addColorStop(1, '#0a2432');
  c.fillStyle = grad; c.fillRect(0, SURFACE_Y, W, H - SURFACE_Y);
  // light rays
  c.save(); c.globalAlpha = G.water === 7 ? 0.05 : 0.13; c.fillStyle = '#fffbe8';
  for (let i = 0; i < 7; i++) {
    const x = 120 + i * 165 + Math.sin(G.time * 0.4 + i) * 18;
    c.beginPath(); c.moveTo(x, SURFACE_Y); c.lineTo(x + 54, SURFACE_Y); c.lineTo(x + 150, H); c.lineTo(x + 40, H); c.closePath(); c.fill();
  }
  c.restore();
  // surface sparkle + waves
  c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 3;
  c.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = SURFACE_Y + Math.sin(x * 0.045 + G.time * 2.6) * 3.2;
    if (x === 0) c.moveTo(x, y); else c.lineTo(x, y);
  }
  c.stroke();
  // sun glitter: a shimmering reflection column under the sun/moon
  const sun = sunPos(G);
  for (let i = 0; i < 64; i++) {
    const row = i / 64, y = SURFACE_Y + 6 + row * 190;
    const spread = 26 + row * 150;
    const x = sun.x + Math.sin(i * 12.9898) * spread + Math.sin(G.time * 2.2 + i * 1.7) * 7;
    const twinkle = 0.25 + 0.55 * Math.abs(Math.sin(G.time * 3.1 + i * 2.39));
    c.fillStyle = `rgba(255,240,200,${(twinkle * (1 - row * 0.65)).toFixed(3)})`;
    c.fillRect(x - (10 + row * 26) / 2, y, 10 + row * 26, 2.6);
  }
  c.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 46; i++) {
    const x = (i * 149 + Math.sin(G.time + i) * 12) % W, y = SURFACE_Y + 8 + (i * 37) % 90;
    c.fillRect(x, y, 16 + (i % 4) * 9, 2.4);
  }
  // foam flecks riding the surface wave
  c.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 30; i++) {
    const x = (i * 211 + G.time * 26) % (W + 40) - 20;
    const y = SURFACE_Y + Math.sin(x * 0.045 + G.time * 2.6) * 3.2;
    c.beginPath(); c.ellipse(x, y + 2, 7 + (i % 3) * 4, 2.2, 0, 0, 7); c.fill();
  }
  // caustic light webs on the shallows
  if (G.water !== 7) {
    c.strokeStyle = 'rgba(255,255,240,0.16)'; c.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const x = 60 + (i * 167) % 1180, y = SURFACE_Y + 60 + (i * 83) % 250;
      const r = 26 + (i % 4) * 13 + Math.sin(G.time * 1.4 + i) * 4;
      c.beginPath(); c.ellipse(x, y, r, r * 0.3, 0.2, 0.3, 2.6); c.stroke();
      c.beginPath(); c.ellipse(x + r * 0.5, y + 9, r * 0.7, r * 0.2, -0.15, 3.4, 5.8); c.stroke();
    }
  }
  // ambient bubbles drifting up from the bed
  c.strokeStyle = 'rgba(230,250,255,0.55)'; c.lineWidth = 1.6;
  for (let i = 0; i < 26; i++) {
    const x = 40 + (i * 197) % 1210 + Math.sin(G.time * 1.8 + i * 2.1) * 6;
    const rise = (G.time * (16 + (i % 5) * 6) + i * 137) % 330;
    const y = H - 26 - rise;
    if (y < SURFACE_Y + 14) continue;
    c.beginPath(); c.arc(x, y, 2.4 + (i % 4) * 1.3, 0, 7); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)';
    c.beginPath(); c.arc(x - 1.4, y - 1.6, 1.1, 0, 7); c.fill();
  }
  // underwater plants, rocks, coral
  for (let i = 0; i < 22; i++) {
    const x = 26 + i * 60 + (i % 4) * 9, sway = Math.sin(G.time * 1.3 + i * 1.7) * 9;
    if (G.water === 4 && i % 3 === 0) {
      c.strokeStyle = ['#f28a9a', '#f2b84b', '#c98af2'][i % 3]; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, H - 26); c.quadraticCurveTo(x + sway, H - 74, x - 12 + sway, H - 104); c.stroke();
      c.beginPath(); c.moveTo(x, H - 44); c.quadraticCurveTo(x + 18, H - 72, x + 26 + sway, H - 92); c.stroke();
    } else {
      c.strokeStyle = G.water === 7 ? 'rgba(90,200,220,0.55)' : 'rgba(46,140,96,0.8)';
      c.lineWidth = 5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, H - 18);
      c.quadraticCurveTo(x + sway, H - 84, x + sway * 1.7, H - 128 - (i % 4) * 18); c.stroke();
    }
  }
  c.fillStyle = 'rgba(30,52,60,0.85)';
  for (let i = 0; i < 9; i++) {
    const x = 70 + i * 148;
    c.beginPath(); c.ellipse(x, H - 22, 62, 26, 0, Math.PI, 7); c.fill();
  }
  // weather
  if (G.weather === 'Rain' || G.weather === 'Storm') {
    c.strokeStyle = 'rgba(220,240,255,0.65)'; c.lineWidth = 2;
    for (let i = 0; i < 90; i++) {
      const x = (i * 97 + G.time * 340) % W, y = (i * 131 + G.time * 560) % H;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - 7, y + 22); c.stroke();
    }
  }
  if (G.weather === 'Snow') {
    c.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 80; i++) {
      const x = (i * 113 + Math.sin(G.time + i) * 24) % W, y = (i * 89 + G.time * 64) % H;
      c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill();
    }
  }
}

function drawAngler(c, G) {
  const boat = WATERS[G.water].boat;
  const baseX = 168, baseY = SURFACE_Y + 6;
  // soft reflection of hull / dock in the water
  c.fillStyle = 'rgba(16,40,50,0.30)';
  c.beginPath(); c.ellipse(178, baseY + 58, 138, 17, 0, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.20)';
  for (let i = 0; i < 7; i++) c.fillRect(70 + i * 34 + Math.sin(G.time * 2.4 + i * 1.8) * 5, baseY + 50 + (i % 3) * 8, 22, 2.4);
  // dock / boat
  if (boat) {
    c.fillStyle = '#8a5a34';
    c.beginPath(); c.moveTo(56, baseY + 8); c.lineTo(300, baseY + 8); c.lineTo(262, baseY + 46); c.lineTo(92, baseY + 46); c.closePath(); c.fill();
    c.fillStyle = '#a87242'; c.fillRect(56, baseY - 2, 244, 13);
    c.fillStyle = '#6e4525'; c.fillRect(96, baseY + 16, 150, 7);
    c.strokeStyle = 'rgba(70,42,20,0.65)'; c.lineWidth = 2;
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(66 + i * 52, baseY + 11); c.lineTo(58 + i * 52, baseY + 44); c.stroke(); }
    c.beginPath(); c.moveTo(60, baseY + 30); c.lineTo(286, baseY + 30); c.stroke();
    // lantern on the stern, lit at dusk and in the Trench
    c.strokeStyle = '#4a3421'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(74, baseY - 2); c.lineTo(74, baseY - 44); c.stroke();
    const lit = G.water === 7 || G.hour > 17 || G.hour < 7;
    if (lit) {
      const glow = c.createRadialGradient(74, baseY - 52, 2, 74, baseY - 52, 44);
      glow.addColorStop(0, 'rgba(255,214,120,0.75)'); glow.addColorStop(1, 'rgba(255,214,120,0)');
      c.fillStyle = glow; c.beginPath(); c.arc(74, baseY - 52, 44, 0, 7); c.fill();
    }
    c.fillStyle = lit ? '#ffd678' : '#c9d4da'; rr(c, 65, baseY - 62, 18, 20, 4); c.fill();
    c.strokeStyle = '#4a3421'; c.lineWidth = 2.4; rr(c, 65, baseY - 62, 18, 20, 4); c.stroke();
  } else {
    c.fillStyle = '#7d5a38';
    for (let i = 0; i < 6; i++) {
      c.fillRect(28 + i * 46, baseY - 4, 42, 12);
      c.fillStyle = 'rgba(60,38,18,0.55)';
      c.fillRect(34 + i * 46, baseY + 1, 30, 2);
      c.beginPath(); c.arc(34 + i * 46, baseY + 2, 2, 0, 7); c.arc(64 + i * 46, baseY + 2, 2, 0, 7); c.fill();
      c.fillStyle = '#7d5a38';
    }
    c.fillStyle = '#5e4228';
    c.fillRect(52, baseY + 6, 13, 74); c.fillRect(238, baseY + 6, 13, 74);
    // reeds by the dock
    c.strokeStyle = '#3f7d52'; c.lineWidth = 4; c.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const x = 18 + i * 13, sway = Math.sin(G.time * 1.6 + i) * 5;
      c.beginPath(); c.moveTo(x, SURFACE_Y + 58); c.quadraticCurveTo(x + sway, SURFACE_Y - 26, x + sway * 1.6, SURFACE_Y - 72 - (i % 3) * 16); c.stroke();
    }
  }
  // tackle box + bucket of catch
  c.fillStyle = '#c94f42'; rr(c, 66, baseY - 34, 58, 32, 6); c.fill();
  c.fillStyle = '#f2e3c2'; c.fillRect(66, baseY - 34, 58, 8);
  c.strokeStyle = '#8a6a2e'; c.lineWidth = 2.4;
  c.beginPath(); c.arc(95, baseY - 36, 13, Math.PI, 7); c.stroke();
  c.fillStyle = '#f2b84b'; c.fillRect(89, baseY - 22, 12, 9);
  c.fillStyle = 'rgba(255,255,255,0.75)';
  for (const bx of [78, 92, 106]) { c.beginPath(); c.arc(bx, baseY - 30, 3, 0, 7); c.fill(); }
  // landing net leaning by the bucket
  c.strokeStyle = '#6e4a2a'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(238, baseY + 2); c.lineTo(262, baseY - 52); c.stroke();
  c.strokeStyle = '#c9d4da'; c.lineWidth = 2.6;
  c.beginPath(); c.ellipse(270, baseY - 64, 19, 25, 0.5, 0, 7); c.stroke();
  c.strokeStyle = 'rgba(201,212,218,0.5)'; c.lineWidth = 1.4;
  for (let i = -2; i <= 2; i++) {
    c.beginPath(); c.moveTo(270 + i * 7 - 10, baseY - 84); c.lineTo(270 + i * 7 + 10, baseY - 44); c.stroke();
    c.beginPath(); c.moveTo(252, baseY - 64 + i * 9); c.lineTo(288, baseY - 64 + i * 9); c.stroke();
  }
  c.fillStyle = '#3d637f'; c.beginPath(); c.moveTo(252, baseY - 30); c.lineTo(292, baseY - 30); c.lineTo(286, baseY + 2); c.lineTo(258, baseY + 2); c.closePath(); c.fill();
  c.strokeStyle = '#9fc4d8'; c.lineWidth = 2.4;
  c.beginPath(); c.arc(272, baseY - 30, 19, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  c.beginPath(); c.moveTo(254, baseY - 16); c.lineTo(290, baseY - 16); c.stroke();
  if (G.dayCatch.length) {
    const f = FISH[G.dayCatch[G.dayCatch.length - 1].fishId];
    drawFishShape(c, f, 272, baseY - 34, 52, -0.5, 1);
  }
  // angler body
  const lean = G.lean * 7, hipX = baseX + lean * 0.4, hipY = baseY - 58;
  c.strokeStyle = '#33475a'; c.lineWidth = 15; c.lineCap = 'round';
  c.beginPath(); c.moveTo(hipX, hipY); c.lineTo(baseX - 20, baseY - 8); c.stroke();
  c.beginPath(); c.moveTo(hipX, hipY); c.lineTo(baseX + 24, baseY - 8); c.stroke();
  // wader boots
  c.fillStyle = '#2e4a3a';
  rr(c, baseX - 34, baseY - 16, 26, 14, 4); c.fill();
  rr(c, baseX + 12, baseY - 16, 28, 14, 4); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.35)';
  c.fillRect(baseX - 30, baseY - 14, 16, 3); c.fillRect(baseX + 16, baseY - 14, 18, 3);
  // jacket torso, then a fishing vest with pockets over it
  const shoulderX = hipX + lean, shoulderY = hipY - 48;
  c.strokeStyle = '#e8b84b'; c.lineWidth = 23;
  c.beginPath(); c.moveTo(hipX, hipY + 6); c.lineTo(shoulderX, shoulderY); c.stroke();
  c.save();
  c.translate((hipX + shoulderX) / 2, (hipY + shoulderY) / 2 + 2);
  c.rotate(Math.atan2(shoulderX - hipX, hipY - shoulderY) * -0.9);
  c.fillStyle = '#7d8a4a'; rr(c, -15, -26, 30, 52, 7); c.fill();
  c.fillStyle = '#66733c'; rr(c, -15, -26, 13, 52, 7); c.fill(); rr(c, 2, -26, 13, 52, 7); c.fill();
  c.strokeStyle = '#4c572c'; c.lineWidth = 2;
  for (const py of [-14, 4]) { rr(c, -12, py, 10, 12, 3); c.stroke(); rr(c, 3, py, 10, 12, 3); c.stroke(); }
  c.fillStyle = '#f2b84b';
  for (const py of [-20, -8, 4, 16]) { c.beginPath(); c.arc(0, py, 2.2, 0, 7); c.fill(); }
  // spare lures pinned to the vest
  for (const [lx, ly, col] of [[-9, -20, '#e84f42'], [9, -2, '#5fb8e8'], [-9, 16, '#ffd94f']]) {
    c.fillStyle = col; c.beginPath(); c.ellipse(lx, ly, 4.6, 2.4, 0.7, 0, 7); c.fill();
  }
  c.restore();
  // belt + creel basket at the hip, a tail sticking out when the day is going well
  c.fillStyle = '#5e4228'; rr(c, hipX - 15, hipY - 2, 31, 8, 3); c.fill();
  c.fillStyle = '#a8793f';
  c.beginPath(); c.moveTo(hipX - 38, hipY + 2); c.lineTo(hipX - 12, hipY + 2);
  c.lineTo(hipX - 16, hipY + 30); c.lineTo(hipX - 34, hipY + 30); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(94,66,40,0.8)'; c.lineWidth = 1.8;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(hipX - 37 + i, hipY + 10 + i * 8); c.lineTo(hipX - 13 - i, hipY + 10 + i * 8); c.stroke(); }
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(hipX - 34 + i * 7, hipY + 2); c.lineTo(hipX - 32 + i * 6, hipY + 30); c.stroke(); }
  if (G.dayCatch.length) {
    c.fillStyle = '#8fb6c4';
    c.beginPath(); c.moveTo(hipX - 26, hipY + 2); c.lineTo(hipX - 38, hipY - 14); c.lineTo(hipX - 20, hipY - 10); c.closePath(); c.fill();
  }
  // scarf, head, hat with band + pinned lure, face
  c.strokeStyle = '#c94f42'; c.lineWidth = 8;
  c.beginPath(); c.moveTo(shoulderX - 9, shoulderY - 4); c.quadraticCurveTo(shoulderX + 4, shoulderY + 3, shoulderX + 13, shoulderY - 5); c.stroke();
  c.beginPath(); c.moveTo(shoulderX - 8, shoulderY - 2);
  c.quadraticCurveTo(shoulderX - 20, shoulderY + 12 + Math.sin(G.time * 2.6) * 3, shoulderX - 15, shoulderY + 26); c.stroke();
  c.fillStyle = '#f0c39a'; c.beginPath(); c.arc(shoulderX + 3, shoulderY - 24, 17, 0, 7); c.fill();
  c.fillStyle = '#6e4a2a'; // hair at the back
  c.beginPath(); c.arc(shoulderX - 7, shoulderY - 22, 11, Math.PI * 0.5, Math.PI * 1.5); c.fill();
  c.fillStyle = '#2e6e63';
  c.beginPath(); c.ellipse(shoulderX + 3, shoulderY - 36, 27, 8, -0.08, 0, 7); c.fill();
  rr(c, shoulderX - 13, shoulderY - 54, 33, 20, 8); c.fill();
  c.fillStyle = '#f2b84b'; c.fillRect(shoulderX - 13, shoulderY - 40, 33, 5);
  c.fillStyle = '#e84f42'; c.beginPath(); c.ellipse(shoulderX + 14, shoulderY - 46, 5, 2.6, 0.6, 0, 7); c.fill();
  c.fillStyle = INK; c.beginPath(); c.arc(shoulderX + 13, shoulderY - 24, 2.6, 0, 7); c.fill();
  c.strokeStyle = 'rgba(120,70,40,0.85)'; c.lineWidth = 2;
  c.beginPath(); c.arc(shoulderX + 12, shoulderY - 15, 5.5, 0.25, 1.7); c.stroke();
  c.fillStyle = 'rgba(232,130,110,0.55)';
  c.beginPath(); c.arc(shoulderX + 6, shoulderY - 16, 4.4, 0, 7); c.fill();
  // rod: bends with tension / aim
  const bend = G.fight ? clamp(G.fight.tension, 0, 100) / 100 : G.phase === 'aim' ? G.aimPower * 0.35 : 0.14;
  const handX = shoulderX + 26, handY = shoulderY + 16;
  const tipX = handX + 238 - bend * 62, tipY = handY - 128 + bend * 66;
  G.rodTip = { x: tipX, y: tipY };
  c.strokeStyle = '#f0c39a'; c.lineWidth = 11;
  c.beginPath(); c.moveTo(shoulderX, shoulderY + 6); c.lineTo(handX, handY); c.stroke();
  c.beginPath(); c.moveTo(shoulderX, shoulderY + 10); c.lineTo(handX - 16, handY + 15); c.stroke();
  c.strokeStyle = '#4a3421'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(handX - 34, handY + 17); c.lineTo(handX + 8, handY - 3); c.stroke();
  c.strokeStyle = '#6e4a2a'; c.lineWidth = 4.4;
  c.beginPath(); c.moveTo(handX, handY);
  c.quadraticCurveTo(handX + 132, handY - 96 + bend * 22, tipX, tipY); c.stroke();
  // reel
  c.fillStyle = '#c9d4da'; c.beginPath(); c.arc(handX + 4, handY + 13, 11, 0, 7); c.fill();
  c.strokeStyle = '#5e6e78'; c.lineWidth = 2.4; c.beginPath(); c.arc(handX + 4, handY + 13, 11, 0, 7); c.stroke();
  return { tipX, tipY };
}

function drawLineAndFish(c, G, tip) {
  let target = G.hookPos || G.lurePos;
  if (!target || G.phase === 'title') return;
  if (G.fight) {
    const leapNow = G.leap > 0 ? Math.sin(clamp(G.leap, 0, 1) * Math.PI) : 0;
    const lenNow = clamp(115 + G.fight.kg * 5.2, 125, 265);
    target = { x: target.x - lenNow * 0.42, y: target.y - leapNow * 88 + lenNow * 0.1 };
  }
  const sag = G.fight ? clamp(70 - G.fight.tension * 0.62, 4, 60) : 34;
  c.strokeStyle = G.fight && G.fight.tension > G.fight.safeLimit ? '#ff7a5e' : 'rgba(255,252,238,0.95)';
  c.lineWidth = G.fight ? 2.6 : 2;
  c.beginPath(); c.moveTo(tip.tipX, tip.tipY);
  c.quadraticCurveTo((tip.tipX + target.x) / 2, Math.max(tip.tipY, target.y) + sag, target.x, target.y);
  c.stroke();
  if (G.phase === 'cast' || G.phase === 'wait' || G.phase === 'bite') {
    // bobber + lure
    c.fillStyle = '#e84f42'; c.beginPath(); c.arc(target.x, SURFACE_Y - 3 + Math.sin(G.time * 3) * 2.4, 8, Math.PI, 7); c.fill();
    c.fillStyle = '#fff8e8'; c.beginPath(); c.arc(target.x, SURFACE_Y - 3 + Math.sin(G.time * 3) * 2.4, 8, 0, Math.PI); c.fill();
    const bait = BAITS[G.profile.bait];
    c.fillStyle = GOLD; c.beginPath(); c.ellipse(target.x, target.y, 11, 5, 0.5, 0, 7); c.fill();
    c.strokeStyle = '#8a6a2e'; c.lineWidth = 2;
    c.beginPath(); c.arc(target.x + 9, target.y + 6, 6, -0.4, 2.6); c.stroke();
    if (bait.depth >= 2) { c.fillStyle = '#5e6e78'; c.beginPath(); c.arc(target.x - 4, target.y - 14, 5, 0, 7); c.fill(); }
  }
  if (G.fight) {
    const f = G.fight;
    const leap = G.leap > 0 ? Math.sin(clamp(G.leap, 0, 1) * Math.PI) : 0;
    const fx = G.hookPos.x, fy = G.hookPos.y - leap * 88;
    const len = clamp(115 + f.kg * 5.2, 125, 265);
    drawFishShape(c, f.fish, fx, fy, len, -0.16 - leap * 0.38 + Math.sin(G.time * 9) * 0.05, -1);
    // splash crown: droplets on ballistic arcs + foam ring
    for (let i = 0; i < 26; i++) {
      const a = -Math.PI * (0.08 + (i % 13) * 0.07), r = 22 + (i * 29) % 74 + leap * 42;
      const dx = fx + Math.cos(a) * r, dy = SURFACE_Y - 4 + Math.sin(a) * r * 0.62;
      c.fillStyle = `rgba(255,255,255,${0.45 + (i % 4) * 0.14})`;
      c.beginPath(); c.ellipse(dx, dy, 2.6 + (i % 3) * 1.5, 3.6 + (i % 4) * 1.4, a + Math.PI / 2, 0, 7); c.fill();
    }
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2.4;
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI * (0.16 + i * 0.13);
      c.beginPath();
      c.moveTo(fx + Math.cos(a) * 18, SURFACE_Y - 6);
      c.quadraticCurveTo(fx + Math.cos(a) * 52, SURFACE_Y - 44 - leap * 30,
        fx + Math.cos(a) * (78 + leap * 34), SURFACE_Y - 2);
      c.stroke();
    }
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3;
    c.beginPath(); c.ellipse(fx, SURFACE_Y + 5, 74 + leap * 40, 13, 0, 0, 7); c.stroke();
    // name plate over the fish: species + weight + rarity, readable at thumbnail size
    const label = `${f.fish.name} · ${f.kg.toFixed(1)} kg · ${RARITY_NAMES[f.fish.rarity].toUpperCase()}`;
    c.font = '800 21px "Trebuchet MS", Verdana, sans-serif';
    const tw = c.measureText(label).width + 30;
    const plateY = Math.max(92, fy - len * 0.34 - 44); panel(c, fx - tw / 2, plateY, tw, 36, 0.88);
    text(c, label, fx, plateY + 19, 21, RARITY_COLORS[f.fish.rarity], 'center', 800);
    if (f.tell !== 0) {
      const dir = f.tell < 0 ? '<< SURGE LEFT — LEAN RIGHT (D)' : 'SURGE RIGHT — LEAN LEFT (A) >>';
      panel(c, 330, 458, 410, 38, 0.92);
      text(c, dir, 535, 478, 19, '#ffd94f', 'center', 800);
    }
  }
}

function drawShadows(c, G) {
  for (const s of G.shadows) {
    const fish = FISH[s.fishId];
    const interested = s.state !== 'wander';
    drawFishShape(c, fish, s.x, s.y, s.len, s.dir > 0 ? 0.04 : Math.PI - 0.04, 1, interested ? 0.92 : 0.55);
    if (s.state === 'inspect') {
      c.fillStyle = 'rgba(255,255,255,0.75)';
      for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(s.x + s.dir * (s.len * 0.55 + i * 7), s.y - 12 - i * 9, 2.6 + i, 0, 7); c.fill(); }
    }
  }
  for (const r of G.ripples) {
    c.strokeStyle = `rgba(255,255,255,${clamp(r.life, 0, 0.8)})`; c.lineWidth = 2.4;
    c.beginPath(); c.ellipse(r.x, SURFACE_Y + 4, r.r, r.r * 0.22, 0, 0, 7); c.stroke();
  }
  for (const p of G.particles) {
    c.fillStyle = p.color; c.globalAlpha = clamp(p.life, 0, 1);
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); c.globalAlpha = 1;
  }
}

function drawHud(c, G) {
  panel(c, 14, 12, 1252, 58, 0.9);
  shadowText(c, 'TIDELEDGER', 28, 41, 24, '#ffe8b4');
  text(c, WATERS[G.water].name, 196, 31, 16.5, PAPER, 'left', 800);
  const exp = G.mode === 'expedition' ? G.expedition : null;
  const sub = G.mode === 'career' ? `Career Season · Day ${G.profile.day} · Season ${G.profile.stats.careerCoins}/6000 coins` :
    G.mode === 'tournament' ? `Tournament · ${Math.max(0, Math.ceil(G.timeLeft))}s left · Score ${Math.round(G.tourneyScore)}` :
    exp ? `Deep Expedition · Band ${exp.band + 1}/8 · ${EXPEDITION_BANDS[exp.band].depthM} m · pressure x${EXPEDITION_BANDS[exp.band].pressure}` :
    `${MODES.find(m => m.id === G.mode).name} · Day ${G.profile.day}`;
  text(c, sub, 196, 54, 12.5, '#bfe0ea', 'left', 600);
  if (exp) {
    text(c, `HAUL ${G.dayCatch.length} fish`, 520, 41, 18, '#7fd48a', 'left', 800);
    text(c, `${G.dayKg.toFixed(1)} kg`, 662, 41, 17, PAPER, 'left', 800);
    text(c, `AT RISK ${G.dayCoins} coins`, 752, 41, 18, '#ff9a8a', 'left', 800);
  } else {
    text(c, `CAUGHT ${G.dayCatch.length}/${G.dayTarget}`, 520, 41, 18, '#7fd48a', 'left', 800);
    text(c, `${G.dayKg.toFixed(1)} kg`, 662, 41, 17, PAPER, 'left', 800);
    text(c, `DAY WORTH ${G.dayCoins} coins`, 752, 41, 18, GOLD, 'left', 800);
  }
  text(c, `Purse ${G.profile.coins}`, 1006, 41, 16, PAPER, 'left', 700);
  text(c, `${formatClock(G.hour)} ${G.weather}`, 1244, 41, 16, '#bfe0ea', 'right', 800);
  c.fillStyle = 'rgba(255,255,255,0.18)'; rr(c, 14, 74, 1252, 7, 4); c.fill();
  c.fillStyle = GOLD; rr(c, 14, 74, 1252 * clamp((G.hour - 5) / 15, 0, 1), 7, 4); c.fill();
}

function drawDayLog(c, G) {
  const x = 1004, y = 92, w = 262, h = 342;
  panel(c, x, y, w, h, 0.9);
  const expedition = G.mode === 'expedition' && G.expedition;
  text(c, expedition ? 'EXPEDITION HOLD' : 'DAY LOG', x + 18, y + 25, 19, '#ffe8b4', 'left', 800);
  text(c, expedition ? 'haul at risk until you surface' : 'what today is worth', x + 18, y + 47, 13, '#bfe0ea', 'left', 600);
  text(c, `${G.dayCatch.length} fish`, x + w - 18, y + 25, 15, '#7fd48a', 'right', 800);
  c.strokeStyle = 'rgba(255,232,180,0.4)'; c.beginPath(); c.moveTo(x + 18, y + 60); c.lineTo(x + w - 18, y + 60); c.stroke();
  const rows = G.dayCatch.slice(-7);
  if (!rows.length) text(c, 'No fish yet. Cast!', x + 18, y + 88, 15, '#bfe0ea');
  rows.forEach((entry, i) => {
    const f = FISH[entry.fishId], ry = y + 82 + i * 30;
    drawFishShape(c, f, x + 42, ry, 42, 0, 1);
    text(c, f.name, x + 72, ry - 7, 13.5, PAPER, 'left', 700);
    text(c, `${entry.kg.toFixed(1)} kg`, x + 72, ry + 9, 12, '#bfe0ea', 'left', 600);
    text(c, `${entry.coins}c`, x + w - 18, ry, 15, GOLD, 'right', 800);
  });
  const ty = y + h - 52;
  c.strokeStyle = 'rgba(255,232,180,0.4)'; c.beginPath(); c.moveTo(x + 18, ty - 16); c.lineTo(x + w - 18, ty - 16); c.stroke();
  text(c, `TOTAL ${G.dayCatch.length} fish · ${G.dayKg.toFixed(1)} kg`, x + 18, ty, 14.5, PAPER, 'left', 800);
  text(c, `${G.dayCoins} coins`, x + 18, ty + 27, 21, expedition ? '#ff9a8a' : GOLD, 'left', 800);
  if (expedition) {
    text(c, G.expedition.trenchCatch ? 'Trench catch aboard!' : 'No Trench catch yet',
      x + w - 18, ty + 27, 12, G.expedition.trenchCatch ? '#7fd48a' : '#bfe0ea', 'right', 700);
  } else {
    const quest = COMMISSIONS.find(q => !G.profile.questsDone.includes(q.id));
    if (quest) text(c, `Next: ${quest.name}`, x + w - 18, ty + 27, 12, '#bfe0ea', 'right', 600);
  }
}

// Oxygen tank + depth ladder, always visible during an expedition.
function drawExpeditionBar(c, G) {
  const exp = G.expedition; if (!exp) return;
  const band = EXPEDITION_BANDS[exp.band];
  panel(c, 24, 92, 356, 90, 0.9);
  text(c, `OXYGEN ${Math.ceil(exp.oxygen)}/${exp.maxOxygen}`, 42, 112, 17,
    exp.oxygen <= 25 ? '#ff7a5e' : '#bfe0ea', 'left', 800);
  text(c, `${band.depthM} m · x${band.haulBonus} haul`, 362, 112, 14, GOLD, 'right', 800);
  c.fillStyle = 'rgba(255,255,255,0.16)'; rr(c, 42, 124, 320, 15, 8); c.fill();
  const frac = clamp(exp.oxygen / exp.maxOxygen, 0, 1);
  c.fillStyle = exp.oxygen <= 25 ? '#e84f42' : exp.oxygen <= 50 ? GOLD : '#5fb8e8';
  if (frac > 0) { rr(c, 42, 124, Math.max(15, 320 * frac), 15, 8); c.fill(); }
  // depth ladder: 8 bands, lit to current depth, Trench marked
  for (let i = 0; i < 8; i++) {
    const bx = 42 + i * 41;
    c.fillStyle = i < exp.band ? 'rgba(95,184,232,0.75)' : i === exp.band ? GOLD : 'rgba(255,255,255,0.14)';
    rr(c, bx, 146, 34, 14, 5); c.fill();
    text(c, `${i + 1}`, bx + 17, 153, 11, i <= exp.band ? INK : '#8fb6c4', 'center', 800);
  }
  text(c, exp.band === 7 ? 'Trench floor — surface to win (U)' : 'N descend · U surface & bank',
    42, 173, 12.5, '#bfe0ea', 'left', 600);
}

// The gamble, stated plainly: descend for richer bands, stay, or surface and bank it all.
function drawExpeditionChoice(c, G) {
  const exp = G.expedition; if (!exp) return;
  const f = expeditionForecast(exp);
  const band = EXPEDITION_BANDS[exp.band];
  c.fillStyle = 'rgba(8,26,36,0.45)'; c.fillRect(0, 0, W, H);
  panel(c, 300, 176, 680, 372, 0.97);
  shadowText(c, exp.band === 7 ? 'THE TRENCH FLOOR' : `BAND ${exp.band + 1} OF 8 — ${band.depthM} m`, 640, 220, 32, '#ffe8b4', 'center');
  text(c, `${WATERS[exp.band].name} · pressure x${band.pressure} · haul bonus x${band.haulBonus}`, 640, 252, 16, '#bfe0ea', 'center', 700);
  text(c, `Haul in the hold: ${exp.haulCount} fish · ${exp.haulKg.toFixed(1)} kg · ${exp.haulCoins} coins AT RISK`, 640, 290, 19, '#ff9a8a', 'center', 800);
  text(c, `Oxygen ${Math.ceil(exp.oxygen)}/${exp.maxOxygen} · ${exp.trenchCatch ? 'Trench catch aboard — surfacing WINS' : 'no Trench catch yet — surfacing banks, but does not win'}`,
    640, 322, 15.5, exp.trenchCatch ? '#7fd48a' : PAPER, 'center', 700);
  if (exp.band < 7) {
    text(c, f.canDescend
      ? `Descend costs ${f.descendCost} oxygen + ${f.nextCastCost} to cast — reserve after: ${Math.floor(f.reserveAfterDescend)}. Next band pays x${f.nextBonus}.`
      : `Not enough oxygen to descend and cast (needs over ${f.descendCost + f.nextCastCost}).`,
      640, 352, 15, f.canDescend ? '#d8ecf2' : '#ff9a8a', 'center', 600);
  } else {
    text(c, 'Every extra cast down here burns 6 oxygen and risks the whole haul.', 640, 352, 15, '#d8ecf2', 'center', 600);
  }
  text(c, 'Run out of oxygen underwater and the entire haul is lost.', 640, 380, 15, '#ff9a8a', 'center', 700);
  const buttons = [
    [330, exp.band < 7 ? 'D — DESCEND' : 'D — NO DEEPER', f.canDescend ? GOLD : '#5e7078'],
    [545, 'F — FISH ON', PAPER],
    [760, exp.trenchCatch ? 'U — SURFACE & WIN' : 'U — SURFACE & BANK', '#7fd48a'],
  ];
  for (const [bx, label, color] of buttons) {
    c.fillStyle = 'rgba(255,255,255,0.08)'; rr(c, bx, 470, 190, 54, 12); c.fill();
    c.strokeStyle = color; c.lineWidth = 2.2; rr(c, bx, 470, 190, 54, 12); c.stroke();
    text(c, label, bx + 95, 497, 15.5, color, 'center', 800);
  }
  text(c, 'Click a choice, or press D / F / U', 640, 448, 14, '#bfe0ea', 'center', 600);
}

function drawBottomBar(c, G) {
  panel(c, 14, 648, 1252, 58, 0.9);
  const bait = BAITS[G.profile.bait];
  text(c, `Bait: ${bait.name} x${G.profile.baitStock[bait.id] || 0}`, 30, 668, 16, PAPER, 'left', 800);
  text(c, `${RODS[G.profile.gear.rod].name} · ${REELS[G.profile.gear.reel].name} · ${LINES[G.profile.gear.line].name}`, 30, 692, 13, '#bfe0ea', 'left', 600);
  const hints = {
    aim: G.mode === 'expedition'
      ? 'HOLD + RELEASE cast · 1-4 depth · N descend · U surface · S shop'
      : 'MOUSE aim · HOLD + RELEASE cast · 1-4 depth · B bait · S shop · C codex',
    cast: 'Cast away...',
    wait: 'W work lure depth · SPACE twitch · R reel in · watch the shadows',
    bite: 'BITE! Press SPACE / CLICK in the ring!',
    fight: 'HOLD reel · release to ease · A/D lean vs tell · keep tension GOLD',
    landed: G.mode === 'expedition' ? 'K keep in hold (at risk) · X release' : 'K keep & sell · X release for codex credit',
    expeditionChoice: 'D descend · F fish on · U surface & bank the haul',
  };
  text(c, hints[G.phase] || hints.aim, 1232, 677, 15.5, '#ffe8b4', 'right', 700);
  if (G.phase === 'aim' && !G.panel) {
    // aim arc + power
    const tip = G.rodTip || { x: 430, y: 210 };
    c.strokeStyle = 'rgba(255,232,180,0.75)'; c.setLineDash([7, 7]); c.lineWidth = 2.6;
    c.beginPath();
    for (let t = 0; t <= 1.001; t += 0.05) {
      const vx = Math.cos(G.aimAngle) * (260 + G.aimPower * 560), vy = -Math.sin(G.aimAngle) * (260 + G.aimPower * 560);
      const px = tip.x + vx * t * 1.15, py = tip.y + vy * t * 1.15 + 340 * t * t * 1.3;
      if (t === 0) c.moveTo(px, py); else c.lineTo(px, py);
      if (py > SURFACE_Y && t > 0.2) break;
    }
    c.stroke(); c.setLineDash([]);
    panel(c, 470, 560, 340, 52, 0.88);
    text(c, 'CAST POWER', 640, 576, 14, '#bfe0ea', 'center', 800);
    c.fillStyle = 'rgba(255,255,255,0.2)'; rr(c, 490, 588, 300, 13, 7); c.fill();
    const grad = c.createLinearGradient(490, 0, 790, 0);
    grad.addColorStop(0, '#7fd48a'); grad.addColorStop(0.7, GOLD); grad.addColorStop(1, '#e84f42');
    c.fillStyle = grad; rr(c, 490, 588, 300 * G.aimPower, 13, 7); c.fill();
    text(c, `Depth: ${['Surface', 'Shallows', 'Midwater', 'Deep'][G.depth]}`, 640, 640, 15, PAPER, 'center', 800);
  }
  if (G.phase === 'bite') {
    const cx = G.lurePos.x, cy = SURFACE_Y - 54;
    c.strokeStyle = '#ffd94f'; c.lineWidth = 5;
    c.beginPath(); c.arc(cx, cy, 16 + G.biteWindow * 44, 0, 7); c.stroke();
    c.strokeStyle = '#7fd48a'; c.beginPath(); c.arc(cx, cy, 30, 0, 7); c.stroke();
    shadowText(c, 'BITE!', cx, cy - 58, 34, '#ffd94f', 'center');
  }
  if (G.fight) {
    const f = G.fight, x = 360, y = 548, w = 560;
    panel(c, x - 16, y - 34, w + 32, 92, 0.9);
    text(c, 'LINE TENSION', x, y - 14, 14, '#bfe0ea', 'left', 800);
    text(c, `Distance ${Math.max(0, f.distance).toFixed(0)} m · Fish stamina ${Math.max(0, Math.round(f.stamina))}`, x + w, y - 14, 14, PAPER, 'right', 700);
    c.fillStyle = 'rgba(255,255,255,0.16)'; rr(c, x, y, w, 20, 10); c.fill();
    c.fillStyle = 'rgba(242,184,75,0.85)'; rr(c, x + w * 0.42, y, w * 0.3, 20, 6); c.fill();
    c.fillStyle = '#e84f42'; rr(c, x + w * (f.safeLimit / 112), y - 4, 4, 28, 2); c.fill();
    const tx = x + w * clamp(f.tension / 112, 0, 1);
    c.fillStyle = f.tension > f.safeLimit ? '#ff5e42' : f.tension >= 42 && f.tension <= 72 ? '#ffd94f' : '#fff8e8';
    c.beginPath(); c.arc(tx, y + 10, 13, 0, 7); c.fill();
    c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    text(c, 'SLACK', x + 8, y + 38, 12, '#bfe0ea', 'left', 800);
    text(c, 'GOLDEN BAND = Ledger x' + (1 + Math.min(0.5, f.golden * 0.03)).toFixed(2), x + w / 2, y + 38, 13.5, GOLD, 'center', 800);
    text(c, 'SNAP', x + w - 8, y + 38, 12, '#ff9a8a', 'right', 800);
    if (f.fray > 1) text(c, `LINE FRAYING ${Math.round(f.fray / 8 * 100)}%`, x + w / 2, y - 52, 17, '#ff7a5e', 'center', 800);
    if (f.slack > 0.4) text(c, 'TOO SLACK — HOOK SLIPPING!', x + w / 2, y - 52, 17, '#ffd94f', 'center', 800);
  }
}

function drawToasts(c, G) {
  G.toasts.slice(-3).forEach((toast, i) => {
    const y = 96 + i * 44;
    panel(c, 24, y, 430, 38, 0.9);
    text(c, toast, 40, y + 20, 15.5, '#ffe8b4', 'left', 700);
  });
  if (G.message) {
    c.font = '800 22px "Trebuchet MS", Verdana, sans-serif';
    const w = c.measureText(G.message).width + 44;
    panel(c, 640 - w / 2, 96, w, 44, 0.9);
    text(c, G.message, 640, 119, 22, PAPER, 'center', 800);
  }
}

function drawTitle(c, G) {
  c.fillStyle = 'rgba(8,26,36,0.42)'; c.fillRect(0, 0, W, H);
  panel(c, 290, 84, 700, 552, 0.94);
  shadowText(c, 'TIDELEDGER', 640, 142, 62, '#ffe8b4', 'center');
  text(c, 'Read the water. Land the legend.', 640, 186, 22, '#bfe0ea', 'center', 700);
  text(c, '88 fish · 8 waters · 28 baits · 18 tackle upgrades', 640, 224, 20, GOLD, 'center', 800);
  text(c, '40 commissions · 36 achievements · 4 modes · 7 rival anglers', 640, 252, 18, PAPER, 'center', 700);
  text(c, 'Cast, work the lure, read the tell, and keep the line in the golden band.', 640, 288, 16.5, '#d8ecf2', 'center', 600);
  text(c, 'Every catch is counted in the Day Log — sell it, release it, complete the codex.', 640, 314, 16.5, '#d8ecf2', 'center', 600);
  MODES.forEach((mode, i) => {
    const y = 356 + i * 56, selected = G.mode === mode.id;
    c.fillStyle = selected ? 'rgba(242,184,75,0.28)' : 'rgba(255,255,255,0.07)';
    rr(c, 370, y - 24, 540, 48, 12); c.fill();
    if (selected) { c.strokeStyle = GOLD; c.lineWidth = 2.4; rr(c, 370, y - 24, 540, 48, 12); c.stroke(); }
    text(c, `${i + 1}. ${mode.name}`, 396, y - 6, 19, selected ? '#ffe8b4' : PAPER, 'left', 800);
    text(c, mode.tag, 396, y + 15, 13.5, '#bfe0ea', 'left', 600);
  });
  text(c, 'ENTER / CLICK to fish · 1-4 choose mode · H help · V achievements', 640, 604, 17, GOLD, 'center', 800);
}

function drawShop(c, G) {
  panel(c, 150, 92, 980, 536, 0.96);
  shadowText(c, 'THE TACKLE SHOP', 186, 130, 34, '#ffe8b4');
  text(c, `Purse ${G.profile.coins} coins · Day worth ${G.dayCoins} coins · TAB shelf · arrows + ENTER buy · ESC close`,
    186, 163, 15.5, '#bfe0ea', 'left', 600);
  const tabs = ['Rods', 'Reels', 'Lines', 'Baits (28)'];
  tabs.forEach((tab, i) => {
    const x = 186 + i * 150;
    c.fillStyle = G.shopTab === i ? 'rgba(242,184,75,0.35)' : 'rgba(255,255,255,0.08)';
    rr(c, x, 182, 136, 38, 10); c.fill();
    text(c, tab, x + 68, 202, 17, G.shopTab === i ? '#ffe8b4' : PAPER, 'center', 800);
  });
  text(c, `codex ${Object.keys(G.profile.codex).length}/88 · quests ${G.profile.questsDone.length}/40 · badges ${G.profile.achievements.length}/36`,
    1094, 202, 14.5, '#bfe0ea', 'right', 700);

  if (G.shopTab === 3) {
    // All 28 baits on one wall, 7 x 4, each matched to a water and a depth band.
    text(c, 'BAIT WALL — all 28 kinds. ENTER buys 5 and ties it on.', 186, 244, 16, '#ffe8b4', 'left', 800);
    BAITS.forEach((bait, i) => {
      const col = i % 7, row = Math.floor(i / 7);
      const x = 186 + col * 136, y = 262 + row * 86;
      const selected = G.selection === i;
      const tied = G.profile.bait === bait.id;
      c.fillStyle = selected ? 'rgba(242,184,75,0.32)' : 'rgba(255,255,255,0.06)';
      rr(c, x, y, 128, 78, 10); c.fill();
      if (selected || tied) {
        c.strokeStyle = tied ? '#7fd48a' : GOLD; c.lineWidth = 2.4; rr(c, x, y, 128, 78, 10); c.stroke();
      }
      c.fillStyle = WATERS[bait.water].water[0];
      c.beginPath(); c.arc(x + 15, y + 17, 6, 0, 7); c.fill();
      text(c, bait.name, x + 64, y + 17, 12, PAPER, 'center', 800);
      text(c, WATERS[bait.water].name, x + 64, y + 37, 10.5, '#bfe0ea', 'center', 600);
      text(c, `depth ${['Surface', 'Shallows', 'Midwater', 'Deep'][bait.depth]}`, x + 64, y + 53, 10.5, '#8fb6c4', 'center', 600);
      text(c, `${bait.price}c x5 · stock ${G.profile.baitStock[bait.id] || 0}${tied ? ' · TIED' : ''}`,
        x + 64, y + 69, 11, tied ? '#7fd48a' : GOLD, 'center', 800);
    });
    return;
  }

  const tables = [RODS, REELS, LINES];
  const kinds = ['rod', 'reel', 'line'];
  tables[G.shopTab].forEach((item, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 186 + col * 472, y = 258 + row * 50;
    const owned = G.profile.ownedGear.includes(kinds[G.shopTab] + item.id);
    const equipped = G.profile.gear[kinds[G.shopTab]] === item.id;
    const selected = G.selection === i;
    c.fillStyle = selected ? 'rgba(242,184,75,0.3)' : 'rgba(255,255,255,0.06)';
    rr(c, x, y - 21, 452, 44, 10); c.fill();
    if (selected) { c.strokeStyle = GOLD; c.lineWidth = 2.2; rr(c, x, y - 21, 452, 44, 10); c.stroke(); }
    text(c, item.name, x + 16, y - 5, 16.5, PAPER, 'left', 800);
    const detail = G.shopTab === 0 ? `power x${item.power} · cast x${item.cast}` :
      G.shopTab === 1 ? `drag x${item.drag} — holds tension in the golden band` :
      `strength ${item.strength} — raises the snap limit`;
    text(c, detail, x + 16, y + 13, 12.5, '#bfe0ea', 'left', 600);
    text(c, equipped ? 'EQUIPPED' : owned ? 'OWNED' : `${item.price}c`,
      x + 436, y, 15.5, equipped ? '#7fd48a' : G.profile.coins >= item.price ? GOLD : '#ff9a8a', 'right', 800);
  });
  // The full bait wall stays visible on every shelf: 28 kinds, 7 x 4, countable at a glance.
  text(c, 'BAIT WALL — all 28 kinds, matched to water + depth (TAB to Baits)', 186, 402, 15, '#ffe8b4', 'left', 800);
  BAITS.forEach((bait, i) => {
    const x = 186 + (i % 7) * 136, y = 418 + Math.floor(i / 7) * 42;
    const tied = G.profile.bait === bait.id;
    c.fillStyle = tied ? 'rgba(127,212,138,0.20)' : 'rgba(255,255,255,0.06)';
    rr(c, x, y, 128, 36, 9); c.fill();
    if (tied) { c.strokeStyle = '#7fd48a'; c.lineWidth = 2; rr(c, x, y, 128, 36, 9); c.stroke(); }
    c.fillStyle = WATERS[bait.water].water[0];
    c.beginPath(); c.arc(x + 12, y + 12, 5, 0, 7); c.fill();
    text(c, bait.name, x + 68, y + 12, 11, PAPER, 'center', 700);
    text(c, `${bait.price}c · stock ${G.profile.baitStock[bait.id] || 0} · depth ${bait.depth}`,
      x + 64, y + 27, 10.5, GOLD, 'center', 600);
  });
  text(c, 'Gear changes the fight: rod power lands fish faster, reel drag holds tension, line strength raises the snap limit.',
    640, 606, 14, '#8fb6c4', 'center', 600);
}

function wrapText(c, str, maxWidth, size, weight = 600) {
  c.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  const words = str.split(' '), lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (c.measureText(trial).width > maxWidth && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

function drawAchievements(c, G) {
  panel(c, 90, 82, 1100, 556, 0.96);
  const earned = G.profile.achievements.length;
  shadowText(c, `ACHIEVEMENTS — ${earned}/36 earned`, 126, 120, 32, '#ffe8b4');
  text(c, 'Every badge states exactly what it takes. Arrows browse · ESC close', 126, 150, 15, '#bfe0ea', 'left', 600);
  ACHIEVEMENTS.forEach((ach, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 126 + col * 356, y = 168 + row * 36;
    const done = G.profile.achievements.includes(i);
    const selected = G.selection === i;
    c.fillStyle = selected ? 'rgba(242,184,75,0.26)' : done ? 'rgba(127,212,138,0.13)' : 'rgba(255,255,255,0.045)';
    rr(c, x, y, 344, 34, 9); c.fill();
    // medal: gold disc + ribbon when earned, dim outline when not
    c.fillStyle = done ? GOLD : 'rgba(255,255,255,0.14)';
    c.beginPath(); c.arc(x + 19, y + 15, 10, 0, 7); c.fill();
    c.fillStyle = done ? '#c94f42' : 'rgba(255,255,255,0.10)';
    c.beginPath(); c.moveTo(x + 13, y + 22); c.lineTo(x + 19, y + 33); c.lineTo(x + 25, y + 22); c.closePath(); c.fill();
    if (done) {
      c.strokeStyle = INK; c.lineWidth = 2.4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x + 14.5, y + 15); c.lineTo(x + 17.5, y + 18.5); c.lineTo(x + 24, y + 10.5); c.stroke();
    }
    text(c, ach.name, x + 38, y + 11, 13.5, done ? '#ffe8b4' : PAPER, 'left', 800);
    const lines = wrapText(c, ach.desc, 292, 10.5);
    text(c, lines[0] + (lines.length > 1 ? '…' : ''), x + 38, y + 25, 10.5, '#a8c8d4', 'left', 600);
  });
  const ach = ACHIEVEMENTS[G.selection];
  if (ach) {
    const done = G.profile.achievements.includes(G.selection);
    text(c, `${done ? 'EARNED' : 'LOCKED'} — ${ach.name}: ${ach.desc}`, 640, 618, 15.5,
      done ? '#7fd48a' : '#ffe8b4', 'center', 700);
  }
}

function drawCodex(c, G) {
  panel(c, 90, 82, 1100, 556, 0.96);
  const found = Object.keys(G.profile.codex).length;
  shadowText(c, `FISH CODEX — ${found}/88 species logged`, 126, 122, 32, '#ffe8b4');
  text(c, 'Arrows browse · ESC close · legends hide in every water', 126, 154, 15, '#bfe0ea', 'left', 600);
  const page = Math.floor(G.selection / 24);
  FISH.slice(page * 24, page * 24 + 24).forEach((fish, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    const x = 126 + col * 176, y = 196 + row * 104;
    const known = G.profile.codex[fish.id];
    const selected = G.selection === page * 24 + i;
    c.fillStyle = selected ? 'rgba(242,184,75,0.28)' : 'rgba(255,255,255,0.06)';
    rr(c, x, y - 42, 164, 92, 12); c.fill();
    if (known) drawFishShape(c, fish, x + 82, y - 12, 108, 0, 1);
    else drawFishShape(c, { ...fish, body: '#22343e', fin: '#18262e', pattern: 'plain', silhouette: true }, x + 82, y - 12, 108, 0, 1, 0.9);
    text(c, known ? fish.name : '???', x + 82, y + 26, 13, known ? RARITY_COLORS[fish.rarity] : '#7d929e', 'center', 800);
    text(c, known ? `${WATERS[fish.water].name.split(' ')[0]} · best ${known.best.toFixed(1)}kg x${known.count}` : WATERS[fish.water].name,
      x + 82, y + 42, 10.5, '#bfe0ea', 'center', 600);
  });
  const fish = FISH[G.selection];
  if (G.profile.codex[fish.id]) text(c, `"${fish.note}" — ${fish.temperament}, ${RARITY_NAMES[fish.rarity]}, base ${fish.price} coins`, 640, 618, 15.5, '#ffe8b4', 'center', 700);
  else text(c, `Undiscovered ${RARITY_NAMES[fish.rarity]} of ${WATERS[fish.water].name}. Match bait and depth, fish the golden hours.`, 640, 618, 15, '#bfe0ea', 'center', 600);
}

function drawMap(c, G) {
  panel(c, 130, 92, 1020, 536, 0.96);
  shadowText(c, 'CHOOSE YOUR WATER', 166, 132, 34, '#ffe8b4');
  text(c, 'Spots and times matter: weather, hour, bait and depth all move the bite. ENTER travel · ESC close', 166, 166, 15.5, '#bfe0ea', 'left', 600);
  WATERS.forEach((water, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 166 + col * 248, y = 206 + row * 196;
    const unlocked = G.unlockedWaters.includes(i);
    const selected = G.selection === i;
    const grad = c.createLinearGradient(0, y, 0, y + 150);
    grad.addColorStop(0, water.sky[0]); grad.addColorStop(0.55, water.water[0]); grad.addColorStop(1, water.water[1]);
    c.fillStyle = grad; rr(c, x, y, 228, 150, 14); c.fill();
    if (selected) { c.strokeStyle = GOLD; c.lineWidth = 3.4; rr(c, x, y, 228, 150, 14); c.stroke(); }
    c.fillStyle = water.sun; c.beginPath(); c.arc(x + 186, y + 34, 17, 0, 7); c.fill();
    const sample = FISH.find(f => f.water === i && f.rarity === 3) || FISH[i * 11];
    drawFishShape(c, sample, x + 104, y + 96, 128, -0.12, 1, unlocked ? 1 : 0.35);
    text(c, water.name, x + 14, y + 24, 16.5, i === 7 ? '#d8ecf2' : unlocked ? INK : '#40525c', 'left', 800);
    text(c, unlocked ? water.tag : `Unlock at ${water.unlock} career coins`, x + 14, y + 46, 12, unlocked ? '#28424e' : '#5e7078', 'left', 700);
    text(c, unlocked ? '11 species · tap to travel' : 'LOCKED', x + 14, y + 132, 12.5, unlocked ? '#17303a' : '#7d2e24', 'left', 800);
  });
}

function drawQuests(c, G) {
  panel(c, 150, 92, 980, 536, 0.96);
  shadowText(c, `COMMISSIONS — ${G.profile.questsDone.length}/40 complete`, 186, 132, 32, '#ffe8b4');
  text(c, 'The harbour board pays for range, patience and nerve. ESC close', 186, 164, 15, '#bfe0ea', 'left', 600);
  const page = Math.floor(G.selection / 12);
  COMMISSIONS.slice(page * 12, page * 12 + 12).forEach((q, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 186 + col * 472, y = 206 + row * 66;
    const done = G.profile.questsDone.includes(q.id);
    const progress = Math.min(questProgress(G.profile, q), q.target);
    c.fillStyle = done ? 'rgba(127,212,138,0.16)' : 'rgba(255,255,255,0.06)';
    rr(c, x, y - 26, 452, 56, 10); c.fill();
    text(c, `${done ? 'DONE ' : ''}${q.name}`, x + 14, y - 10, 15.5, done ? '#7fd48a' : PAPER, 'left', 800);
    text(c, q.desc, x + 14, y + 11, 12.5, '#bfe0ea', 'left', 600);
    text(c, `${progress}/${q.target} · ${q.reward}c`, x + 438, y, 14.5, GOLD, 'right', 800);
    c.fillStyle = 'rgba(255,255,255,0.16)'; rr(c, x + 14, y + 20, 424, 5, 3); c.fill();
    c.fillStyle = done ? '#7fd48a' : GOLD; rr(c, x + 14, y + 20, 424 * clamp(progress / q.target, 0, 1), 5, 3); c.fill();
  });
  text(c, `Page ${page + 1}/4 · arrows browse`, 640, 606, 14, '#bfe0ea', 'center', 600);
}

function drawCatchCard(c, G) {
  const entry = G.catchCard; if (!entry) return;
  const fish = FISH[entry.fishId];
  panel(c, 390, 150, 500, 380, 0.96);
  text(c, entry.isNew ? 'NEW SPECIES!' : 'CAUGHT!', 640, 192, 30, entry.isNew ? '#ffd94f' : '#7fd48a', 'center', 800);
  drawFishShape(c, fish, 640, 286, clamp(190 + entry.kg * 6, 200, 360), -0.08, 1);
  shadowText(c, fish.name, 640, 386, 34, RARITY_COLORS[fish.rarity], 'center');
  text(c, `${entry.kg.toFixed(1)} kg · ${entry.grade} · ${RARITY_NAMES[fish.rarity]} · ${fish.temperament}`, 640, 422, 18, PAPER, 'center', 700);
  text(c, `"${fish.note}"`, 640, 450, 14.5, '#bfe0ea', 'center', 600);
  text(c, entry.bonus && entry.bonus > 1
    ? `Worth ${entry.coins} coins (depth bonus x${entry.bonus}) · haul at risk ${G.dayCoins + entry.coins}`
    : `Worth ${entry.coins} coins · Day total ${G.dayCoins + entry.coins} coins (${G.dayCatch.length + 1}/${G.dayTarget} fish)`,
    640, 482, 16.5, GOLD, 'center', 800);
  text(c, G.mode === 'expedition' ? 'K keep in the hold (at risk)    X release (codex credit)' : 'K / CLICK keep & count it    X release (codex credit, +karma)', 640, 510, 15, PAPER, 'center', 700);
}

function drawDayEnd(c, G) {
  c.fillStyle = 'rgba(8,26,36,0.5)'; c.fillRect(0, 0, W, H);
  panel(c, 300, 78, 680, 564, 0.97);
  const expResult = G.mode === 'expedition' ? G.expeditionResult : null;
  const title = expResult ? (expResult.lost ? 'OXYGEN SPENT — HAUL LOST' :
      expResult.won ? 'EXPEDITION COMPLETE!' : 'SURFACED — HAUL BANKED') :
    G.seasonResult ? (G.seasonResult.won ? 'SEASON CHAMPION!' : 'SEASON OVER') :
    G.mode === 'tournament' ? (G.tourneyPlace === 1 ? 'TOURNAMENT WINNER!' : `TOURNAMENT — ${G.tourneyPlace}${['st','nd','rd'][G.tourneyPlace - 1] || 'th'} PLACE`) :
    'DAY COMPLETE — THE LEDGER';
  shadowText(c, title, 640, 126, 36, '#ffe8b4', 'center');
  text(c, `${WATERS[G.water].name} · ${MODES.find(m => m.id === G.mode).name} · Day ${G.profile.day}`, 640, 162, 16, '#bfe0ea', 'center', 700);
  const rows = G.dayCatch.slice(-6);
  rows.forEach((entry, i) => {
    const f = FISH[entry.fishId], y = 204 + i * 40;
    drawFishShape(c, f, 420, y, 66, 0, 1);
    text(c, f.name, 466, y, 16, PAPER, 'left', 700);
    text(c, `${entry.kg.toFixed(1)} kg`, 700, y, 15, '#bfe0ea', 'left', 600);
    text(c, `${entry.coins} coins`, 880, y, 16, GOLD, 'right', 800);
  });
  if (!rows.length) text(c, 'An empty basket. The fish tell stories about you now.', 640, 240, 17, '#bfe0ea', 'center', 600);
  const y = 470;
  c.strokeStyle = 'rgba(255,232,180,0.45)'; c.beginPath(); c.moveTo(380, y - 18); c.lineTo(900, y - 18); c.stroke();
  text(c, expResult
    ? `Deepest band ${expResult.deepestBand + 1}/8 · ${expResult.haulCount} fish in the hold · ${G.dayKg.toFixed(1)} kg`
    : `Caught ${G.dayCatch.length}/${G.dayTarget} fish · ${G.dayKg.toFixed(1)} kg`, 640, y + 6, 19, PAPER, 'center', 800);
  text(c, expResult
    ? (expResult.lost ? `${expResult.lostCoins} COINS LOST TO THE DEEP` : `HAUL BANKED: ${expResult.banked} COINS`)
    : `THE DAY WAS WORTH ${G.dayCoins} COINS`, 640, y + 42, 27, expResult && expResult.lost ? '#ff7a5e' : GOLD, 'center', 800);
  if (G.mode === 'tournament' && G.rivals) {
    const board = [...G.rivals.map(r => ({ name: r.name, score: r.score })), { name: 'YOU', score: G.tourneyScore }]
      .sort((a, b) => b.score - a.score);
    text(c, board.slice(0, 4).map((r, i) => `${i + 1}. ${r.name} ${Math.round(r.score)}`).join('   '), 640, y + 68, 13.5, '#bfe0ea', 'center', 700);
    text(c, board.slice(4).map((r, i) => `${i + 5}. ${r.name} ${Math.round(r.score)}`).join('   '), 640, y + 90, 13.5, '#bfe0ea', 'center', 700);
  } else if (expResult) {
    text(c, expResult.lost ? 'The codex keeps what you learned. The hold does not.'
      : expResult.won ? `Trench catch aboard, ${expResult.oxygenLeft} oxygen to spare. Every band knows your name.`
      : 'Banked safely — but the Trench legend is still down there.',
      640, y + 76, 15.5, '#bfe0ea', 'center', 700);
  } else if (G.seasonResult) {
    text(c, G.seasonResult.won ? '6,000 coins earned. Every water knows your name.' : `Season coins ${G.profile.stats.careerCoins}/6000 — the ledger stays open.`,
      640, y + 76, 15.5, '#bfe0ea', 'center', 700);
  } else {
    text(c, `Codex ${Object.keys(G.profile.codex).length}/88 · Commissions ${G.profile.questsDone.length}/40 · Purse ${G.profile.coins} coins`,
      640, y + 76, 15.5, '#bfe0ea', 'center', 700);
  }
  text(c, 'ENTER next day · S shop · M waters · ESC title', 640, 618, 16.5, '#ffe8b4', 'center', 800);
}

function drawHelp(c) {
  panel(c, 250, 92, 780, 536, 0.97);
  shadowText(c, 'HOW TO FISH THE LEDGER', 640, 134, 32, '#ffe8b4', 'center');
  const lines = [
    'AIM — mouse sets the angle. HOLD mouse / SPACE to charge, release to cast.',
    'DEPTH — keys 1-4 (or W/S in the water) work the lure from surface to deep.',
    'READ — fish shadows inspect the bait. Match bait to water + depth; dawn,',
    '        dusk, rain and golden hour all raise the bite. Midday is sleepy.',
    'HOOK — when BITE flashes, press SPACE / CLICK as the ring meets the circle.',
    '        Perfect hooks tire the fish and fatten the price.',
    'FIGHT — HOLD to reel, release to ease. Keep tension in the GOLDEN BAND:',
    '        too hot frays the line, too slack slips the hook.',
    'TELL — a fish flashes its surge direction first. Lean A/D the OTHER way',
    '        to counter it, drain stamina, and build the Ledger multiplier.',
    'LEDGER — every catch is counted in the Day Log. Keep to sell, release for',
    '        codex credit. Spend coins on rods, reels, lines and baits; unlock',
    '        8 waters, finish 40 commissions, log all 88 species.',
    'EXPEDITION — 8 depth bands, one 120-oxygen tank. Deeper pays up to x2.4',
    '        but pressure tightens your safe tension. After each keep: D descend,',
    '        F fish on, U surface and bank the haul. Oxygen out = haul LOST.',
    'WIN — 6,000 coins in 12 days, win the Tournament, or surface from the',
    '        Expedition with an Abyssal Trench catch aboard.',
    'LOSE — night falls, the line snaps, rivals outscore you, oxygen runs dry.',
    'V achievements · P pause · R reel in · F fullscreen · ESC close · auto-saves.',
  ];
  lines.forEach((line, i) => text(c, line, 310, 172 + i * 22.5, 15.5, i % 2 ? '#d8ecf2' : PAPER, 'left', 600));
}

export function drawGame(c, G) {
  drawSky(c, G);
  drawWater(c, G);
  drawShadows(c, G);
  const tip = drawAngler(c, G);
  drawLineAndFish(c, G, tip);
  if (G.phase === 'title') { drawTitle(c, G); return; }
  drawHud(c, G);
  if (!G.panel && G.phase !== 'dayEnd') drawDayLog(c, G);
  if (G.mode === 'expedition' && !G.panel && G.phase !== 'dayEnd') drawExpeditionBar(c, G);
  drawBottomBar(c, G);
  drawToasts(c, G);
  if (G.phase === 'landed') drawCatchCard(c, G);
  if (G.panel === 'shop') drawShop(c, G);
  else if (G.panel === 'codex') drawCodex(c, G);
  else if (G.panel === 'map') drawMap(c, G);
  else if (G.panel === 'quests') drawQuests(c, G);
  else if (G.panel === 'achievements') drawAchievements(c, G);
  else if (G.panel === 'help') drawHelp(c);
  else if (G.panel === 'pause') {
    c.fillStyle = 'rgba(8,26,36,0.55)'; c.fillRect(0, 0, W, H);
    panel(c, 440, 260, 400, 190, 0.96);
    shadowText(c, 'PAUSED', 640, 322, 40, '#ffe8b4', 'center');
    text(c, 'P / ESC resume · R restart day · Q title', 640, 378, 16, PAPER, 'center', 700);
  }
  if (G.phase === 'expeditionChoice') drawExpeditionChoice(c, G);
  if (G.phase === 'dayEnd') drawDayEnd(c, G);
}
