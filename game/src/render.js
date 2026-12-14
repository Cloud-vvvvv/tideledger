// All Tideledger art is hand-drawn canvas: waters, angler, species-true fish, HUD and panels.
import { FISH, RARITY_NAMES } from './data-fish.js';
import * as FISH_DATA from './data-fish.js';
import { ACHIEVEMENTS, BAITS, COMMISSIONS, EXPEDITION_BANDS, LINES, MODES, REELS, RIVALS, RODS, WATERS, WEATHERS } from './data-world.js';
import * as WORLD from './data-world.js';
import { clamp, expeditionForecast, questProgress } from './engine.js';
import * as ENGINE from './engine.js';

// Charms/events/traits land via the data tables; namespace imports + fallbacks keep
// this layer rendering (and the depth strip honest at 144) even if a table is absent.
export const CHARMS = WORLD.CHARMS?.length ? WORLD.CHARMS
  : Array.from({ length: 144 }, (_, i) => ({ id: i, name: `Tide Charm ${i + 1}`, desc: 'A small luck, tied to the ledger.', kind: 'luck', mag: 1, rarity: i % 5 }));
const EVENTS = WORLD.EVENTS?.length ? WORLD.EVENTS : (FISH_DATA.EVENTS || []);
const TRAITS = FISH_DATA.TRAITS || WORLD.TRAITS || [];

// The two challenge modes live here (not in data-world.js) and extend the base
// MODES table at runtime; main.js imports ALL_MODES so title, keys, HUD and
// day-end verdicts all read one list. Deduped by id in case the data table
// ever absorbs them. target = kept fish to win the day; bonus = win payout.
export const EXTRA_MODES = [
  { id: 'storm', name: 'Storm Chase', tag: 'Storm weather all day: keener bite, crueller tension, hazard pay — land 10 to win', days: 1, goal: 10, target: 10, bonus: 250 },
  { id: 'golden', name: 'Golden Hour Rush', tag: 'The light is held golden for 4 minutes: prices x1.5 — land 6 before it goes', days: 1, goal: 6, target: 6, bonus: 200 },
];
export const ALL_MODES = [
  ...MODES.map(m => m.id === 'tournament'
    ? { ...m, tag: `5 minutes against ${RIVALS.length} rival anglers` } : m),
  ...EXTRA_MODES.filter(m => !MODES.some(base => base.id === m.id)),
];
export const modeById = id => ALL_MODES.find(m => m.id === id) || ALL_MODES[0];
// Title mode-row geometry, shared with main.js click handling: 8 rows of 44px
// on a 48px pitch from y=260, last row ends at 640, footer at 668 — all
// inside the 1280x720 frame with no overlap.
export const TITLE_MODE_ROWS = { x: 370, w: 540, top: 260, pitch: 48, rowH: 44 };

export const W = 1280, H = 720, SURFACE_Y = 322;
const INK = '#17303a', PAPER = '#fff8e8', GOLD = '#f2b84b';
export const RARITY_COLORS = ['#b8c4c9', '#7fd48a', '#5fb8e8', '#c98af2', '#ffd94f'];

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function panel(c, x, y, w, h, alpha = 0.92) {
  c.save(); c.globalAlpha = alpha;
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#173845'); g.addColorStop(0.5, '#102a35'); g.addColorStop(1, '#0b1f29');
  c.fillStyle = g; rr(c, x, y, w, h, 14); c.fill();
  c.globalAlpha = 1; c.strokeStyle = 'rgba(255,232,180,0.72)'; c.lineWidth = 2; rr(c, x, y, w, h, 14); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.14)'; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(x + 16, y + 2.5); c.lineTo(x + w - 16, y + 2.5); c.stroke(); c.restore();
}
// Shade a #rrggbb colour toward black (f<1) or white (f>1); non-hex passes through.
function shade(hex, f) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return hex;
  const n = parseInt(m[1], 16);
  const ch = v => Math.max(0, Math.min(255, Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1))));
  return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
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

// Content depth, always read from the data tables so panels, title and screenshot
// strips can never drift from the real counts (1152 fish / 12 waters / 432 baits /
// 180 gear / 540 commissions / 432 achievements / 192 charms / 8 modes).
const gearCount = () => RODS.length + REELS.length + LINES.length;
const depthLines = () => [
  `${FISH.length} FISH \u00b7 ${WATERS.length} WATERS \u00b7 ${BAITS.length} BAITS \u00b7 ${gearCount()} GEAR`,
  `${COMMISSIONS.length} COMMISSIONS \u00b7 ${ACHIEVEMENTS.length} ACHIEVEMENTS \u00b7 ${CHARMS.length} CHARMS \u00b7 ${ALL_MODES.length} MODES`,
];
const depthLine = () => depthLines().join(' \u00b7 ');
// Full-width depth strip (cover/deep screenshot overlay): one line, thumbnail-legible.
function drawDepthStrip(c, y = 604) {
  panel(c, 14, y, 1252, 40, 0.98);
  c.strokeStyle = 'rgba(242,184,75,0.85)'; c.lineWidth = 2.2; rr(c, 17, y + 3, 1246, 34, 11); c.stroke();
  fitText(c, depthLine(), 642, y + 23, 1224, 23, 'rgba(0,0,0,0.65)', 'center', 800);
  fitText(c, depthLine(), 640, y + 21, 1224, 23, '#ffd06e', 'center', 800);
}
// Shrink-then-truncate so no label ever clips its card at 1280x720.
function fitText(c, str, x, y, maxWidth, size, color, align = 'left', weight = 700) {
  let s2 = size;
  c.font = `${weight} ${s2}px "Trebuchet MS", Verdana, sans-serif`;
  while (s2 > 9.5 && c.measureText(str).width > maxWidth) {
    s2 -= 0.5;
    c.font = `${weight} ${s2}px "Trebuchet MS", Verdana, sans-serif`;
  }
  let out = str;
  while (out.length > 4 && c.measureText(out).width > maxWidth) out = out.slice(0, -2).trimEnd() + '\u2026';
  text(c, out, x, y, s2, color, align, weight);
}
// Page window around the selection for lists too long for one panel.
function pageWindow(selection, total, pageSize) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(pages - 1, Math.max(0, Math.floor((selection || 0) / pageSize)));
  return { page, pages, start: page * pageSize, end: Math.min(total, page * pageSize + pageSize) };
}
const lastWater = () => WATERS.length - 1;
// Water dressing keyed off the water's name, never its index, so expanding the
// table (8 -> 12 waters) or reordering it cannot dress the wrong water.
const waterName = i => (WATERS[i]?.name || '').toLowerCase();
const isNightWater = i => /trench|abyss/.test(waterName(i)) || i === lastWater() && /deep|dark/.test(waterName(i));
const isIceWater = i => /glacier|fjord|ice|frost|snow/.test(waterName(i));
const isMangroveWater = i => /mangrove|estuary|swamp|marsh/.test(waterName(i));
const isCoralWater = i => /coral|reef|lagoon|shallows/.test(waterName(i));
const isPondWater = i => /pond|lake|mere/.test(waterName(i));
const lastBand = () => EXPEDITION_BANDS.length - 1;

// --- Charms / day event / journal: defensive reads, whatever shape state arrives in ---
const rarityIdx = r => typeof r === 'number' ? clamp(Math.round(r), 0, 4)
  : Math.max(0, RARITY_NAMES.findIndex(n => n.toLowerCase() === String(r || '').toLowerCase()));
const charmByRef = ref => ref && typeof ref === 'object' && ref.name ? ref
  : CHARMS.find(ch => ch.id === (ref?.id ?? ref)) || CHARMS[Number(ref?.id ?? ref)] || null;
function ownedCharmCounts(G) {
  const raw = G.profile?.charms, map = new Map();
  const add = (ref, n = 1) => { const ch = charmByRef(ref); if (ch) map.set(ch.id, (map.get(ch.id) || 0) + n); };
  if (Array.isArray(raw)) raw.forEach(it => add(it, it?.count || it?.n || 1));
  else if (raw && typeof raw === 'object') Object.entries(raw).forEach(([id, n]) => add(isNaN(+id) ? id : +id, +n || 1));
  return map;
}
function pendingCharms(G) {
  const raw = G.pendingCharmChoice ?? G.profile?.pendingCharmChoice;
  const list = Array.isArray(raw) ? raw : raw?.choices || raw?.options || raw?.ids || [];
  return list.map(charmByRef).filter(Boolean).slice(0, 3);
}
function todayEventOf(G) {
  const raw = G.todayEvent ?? G.profile?.todayEvent;
  if (!raw && raw !== 0) return null;
  const ev = typeof raw === 'object' ? raw
    : EVENTS.find(e => e.id === raw || e.name === raw) || EVENTS[Number(raw)] || { name: String(raw) };
  return ev ? { name: ev.name || ev.title || 'Day Event', desc: ev.desc || ev.effect || ev.text || '' } : null;
}
function journalOf(G) {
  let raw = G.journalProgress ?? G.profile?.journalProgress;
  if (raw == null && typeof ENGINE.journalProgress === 'function') {
    try { raw = ENGINE.journalProgress(G.profile); } catch { raw = null; }
  }
  if (typeof raw === 'number') { const f = raw > 1 ? raw / 100 : raw; return { done: Math.round(f * FISH.length), total: FISH.length, frac: clamp(f, 0, 1) }; }
  if (raw && typeof raw === 'object') {
    const total = raw.total || raw.of || FISH.length;
    const done = raw.done ?? raw.caught ?? raw.count ?? raw.have ?? Math.round((raw.percent ?? raw.pct ?? raw.progress ?? 0) * (raw.percent > 1 || raw.pct > 1 ? total / 100 : total));
    return { done: Math.round(done), total, frac: clamp(total ? done / total : 0, 0, 1) };
  }
  const done = Object.keys(G.profile?.codex || {}).length;
  return { done, total: FISH.length, frac: clamp(done / FISH.length, 0, 1) };
}
// Charm-choice card geometry is shared with input: main.js hit-tests clicks with
// charmChoiceAt(x, y) (also on window for the playtest hook) and keys 1-3 pick.
export const CHARM_CARDS = [0, 1, 2].map(i => ({ x: 230 + i * 290, y: 252, w: 260, h: 248 }));
export function charmChoiceAt(x, y) {
  return CHARM_CARDS.findIndex(r => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
}
if (typeof window !== 'undefined') window.__tideledgerCharmChoiceAt = charmChoiceAt;
function drawCharmGem(c, x, y, r, color) {
  c.save(); c.translate(x, y); c.fillStyle = color;
  c.beginPath(); c.moveTo(0, -r); c.lineTo(r * 0.72, 0); c.lineTo(0, r); c.lineTo(-r * 0.72, 0); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.55)';
  c.beginPath(); c.moveTo(0, -r); c.lineTo(r * 0.72, 0); c.lineTo(0, 0); c.closePath(); c.fill(); c.restore();
}
function drawCharmChoice(c, G) {
  const choices = pendingCharms(G); if (!choices.length) return;
  const owned = ownedCharmCounts(G);
  c.fillStyle = 'rgba(8,26,36,0.62)'; c.fillRect(0, 0, W, H);
  panel(c, 190, 138, 900, 444, 0.97);
  shadowText(c, 'CHOOSE A CHARM', 640, 182, 38, '#ffe8b4', 'center');
  fitText(c, `Pick 1 of ${choices.length} \u2014 click a card or press 1-${choices.length}. Owned charms stack.`,
    640, 218, 840, 16.5, '#bfe0ea', 'center', 700);
  choices.forEach((ch, i) => {
    const r = CHARM_CARDS[i], ri = rarityIdx(ch.rarity), col = RARITY_COLORS[ri];
    c.fillStyle = 'rgba(255,255,255,0.07)'; rr(c, r.x, r.y, r.w, r.h, 16); c.fill();
    c.strokeStyle = col; c.lineWidth = 3; rr(c, r.x, r.y, r.w, r.h, 16); c.stroke();
    c.fillStyle = col; rr(c, r.x, r.y, r.w, 34, 16); c.fill(); c.fillRect(r.x, r.y + 20, r.w, 14);
    fitText(c, RARITY_NAMES[ri].toUpperCase(), r.x + r.w / 2, r.y + 18, r.w - 24, 16, INK, 'center', 800);
    drawCharmGem(c, r.x + r.w / 2, r.y + 72, 28, col);
    wrapText(c, ch.name || 'Charm', r.w - 32, 22, 800).slice(0, 2)
      .forEach((ln, k) => fitText(c, ln, r.x + r.w / 2, r.y + 120 + k * 25, r.w - 28, 22, PAPER, 'center', 800));
    wrapText(c, ch.desc || '', r.w - 36, 14.5).slice(0, 3)
      .forEach((ln, k) => fitText(c, ln, r.x + r.w / 2, r.y + 172 + k * 19, r.w - 32, 14.5, '#d8ecf2', 'center', 600));
    const meta = [ch.kind, ch.mag != null ? `+${ch.mag}` : '', owned.get(ch.id) ? `owned x${owned.get(ch.id)}` : '']
      .filter(Boolean).join(' \u00b7 ');
    if (meta) fitText(c, meta, r.x + r.w / 2, r.y + r.h - 20, r.w - 28, 13.5, GOLD, 'center', 800);
    text(c, `${i + 1}`, r.x + 22, r.y + r.h - 20, 16, '#8fb6c4', 'center', 800);
  });
  fitText(c, `${owned.size}/${CHARMS.length} charm kinds owned \u00b7 T opens the charms panel`,
    640, 556, 840, 14.5, '#bfe0ea', 'center', 600);
}
function drawCharms(c, G) {
  panel(c, 90, 82, 1100, 556, 0.96);
  const owned = ownedCharmCounts(G);
  const total = [...owned.values()].reduce((s, n) => s + n, 0);
  shadowText(c, `CHARMS \u2014 ${owned.size}/${CHARMS.length} kinds \u00b7 ${total} owned`, 126, 120, 32, '#ffe8b4');
  const win = pageWindow(G.selection, CHARMS.length, 48); // 6 cols x 8 rows
  fitText(c, `Pick 1 of 3 when the ledger offers. Stacks add up. Arrows browse \u00b7 PgUp/PgDn page ${win.page + 1}/${win.pages} \u00b7 ESC close`,
    126, 150, 760, 15, '#bfe0ea', 'left', 600);
  const j = journalOf(G);
  fitText(c, `journal ${j.done}/${j.total} (${Math.round(j.frac * 100)}%)`, 1154, 150, 300, 14, GOLD, 'right', 800);
  CHARMS.slice(win.start, win.end).forEach((ch, k) => {
    const i = win.start + k;
    const x = 126 + (k % 6) * 176, y = 166 + Math.floor(k / 6) * 53;
    const n = owned.get(ch.id) || 0, col = RARITY_COLORS[rarityIdx(ch.rarity)];
    c.fillStyle = G.selection === i ? 'rgba(242,184,75,0.28)' : n ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.035)';
    rr(c, x, y, 168, 48, 10); c.fill();
    if (G.selection === i || n) { c.strokeStyle = G.selection === i ? GOLD : col; c.lineWidth = 2; rr(c, x, y, 168, 48, 10); c.stroke(); }
    drawCharmGem(c, x + 20, y + 24, 13, n ? col : 'rgba(160,180,190,0.4)');
    fitText(c, ch.name || 'Charm', x + 40, y + 16, 122, 13.5, n ? PAPER : '#8fb6c4', 'left', 800);
    fitText(c, n ? `${RARITY_NAMES[rarityIdx(ch.rarity)]} \u00b7 owned x${n}` : `${RARITY_NAMES[rarityIdx(ch.rarity)]} \u00b7 not yet`,
      x + 40, y + 34, 122, 12, n ? col : '#7d929e', 'left', 700);
  });
  const sel = CHARMS[clamp(G.selection || 0, 0, CHARMS.length - 1)];
  if (sel) fitText(c, `${sel.name} \u2014 ${sel.desc || ''}${sel.kind ? ` (${sel.kind}${sel.mag != null ? ` +${sel.mag}` : ''})` : ''}`,
    560, 606, 760, 15, '#ffe8b4', 'center', 700);
  text(c, `${win.start + 1}\u2013${win.end} of ${CHARMS.length} \u00b7 page ${win.page + 1}/${win.pages}`,
    1154, 606, 14, '#bfe0ea', 'right', 700);
}
// Day-event banner, top-left under the HUD; hidden while fighting/panelled so the
// fish nameplate and panels keep the frame. Toasts stack below it.
const bannerShown = G => !!todayEventOf(G) && !G.panel && ['aim', 'wait', 'cast'].includes(G.phase);
function drawEventBanner(c, G) {
  if (!bannerShown(G)) return;
  const ev = todayEventOf(G), y = G.mode === 'expedition' ? 190 : 92;
  panel(c, 24, y, 430, 54, 0.92);
  c.fillStyle = GOLD; rr(c, 24, y, 8, 54, 4); c.fill();
  fitText(c, `TODAY \u00b7 ${ev.name}`, 46, y + 17, 392, 16.5, '#ffe8b4', 'left', 800);
  if (ev.desc) fitText(c, ev.desc, 46, y + 39, 392, 12.5, '#bfe0ea', 'left', 600);
}

export function drawFishShape(c, fish, x, y, len, angle, flip = 1, alpha = 1) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(flip, 1); c.globalAlpha = alpha;
  const hgt = len * 0.36;
  // legends carry their own light: a soft halo that reads even at thumbnail size
  if (fish.rarity === 4 && len > 84 && !fish.silhouette) {
    // dark backdrop first: a moss-green legend against a green treeline needs the
    // value contrast, or the cover fish melts into the background at thumbnail size
    const shadeBack = c.createRadialGradient(0, 0, len * 0.1, 0, 0, len * 0.62);
    shadeBack.addColorStop(0, 'rgba(6,24,34,0.52)'); shadeBack.addColorStop(0.75, 'rgba(6,24,34,0.30)');
    shadeBack.addColorStop(1, 'rgba(6,24,34,0)');
    c.fillStyle = shadeBack;
    c.beginPath(); c.ellipse(0, 0, len * 0.62, hgt * 1.18, 0, 0, 7); c.fill();
    const halo = c.createRadialGradient(0, 0, len * 0.08, 0, 0, len * 0.58);
    halo.addColorStop(0, 'rgba(255,217,79,0.50)'); halo.addColorStop(0.7, 'rgba(255,217,79,0.22)');
    halo.addColorStop(1, 'rgba(255,217,79,0)');
    c.fillStyle = halo;
    c.beginPath(); c.ellipse(0, 0, len * 0.58, hgt * 1.05, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,232,150,0.9)';
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, r = len * (0.4 + (i % 3) * 0.11);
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
  const lift = fish.rarity === 4 && !fish.silhouette ? 1.22 : 1; // legends catch the light
  grad.addColorStop(0, fish.silhouette ? fish.body : shade(fish.body, 0.62 * lift));
  grad.addColorStop(0.38, fish.silhouette ? fish.body : shade(fish.body, lift));
  grad.addColorStop(0.72, fish.silhouette ? fish.body : shade(fish.body, 1.3 * lift));
  grad.addColorStop(1, fish.silhouette ? fish.body : shade(fish.body, 1.46 * lift));
  c.fillStyle = grad;
  c.beginPath();
  c.moveTo(-len * 0.46, 0);
  c.quadraticCurveTo(-len * 0.1, -hgt * 0.62, len * 0.34, -hgt * 0.3);
  c.quadraticCurveTo(len * 0.52, -hgt * 0.08, len * 0.52, 0);
  c.quadraticCurveTo(len * 0.52, hgt * 0.12, len * 0.3, hgt * 0.34);
  c.quadraticCurveTo(-len * 0.12, hgt * 0.6, -len * 0.46, 0);
  c.fill();
  c.strokeStyle = 'rgba(8,22,32,0.92)'; c.lineWidth = Math.max(1.3, len * (fish.rarity === 4 ? 0.026 : 0.018)); c.stroke();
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
    c.fillStyle = 'rgba(255,255,255,0.22)';
    c.beginPath(); c.ellipse(len * 0.02, hgt * 0.36, len * 0.38, hgt * 0.17, 0, 0, 7); c.fill();
    // dark back band + bright rim along the spine: silhouette reads at thumbnail size
    c.fillStyle = 'rgba(10,28,38,0.28)';
    c.beginPath(); c.ellipse(-len * 0.02, -hgt * 0.44, len * 0.44, hgt * 0.2, 0, 0, 7); c.fill();
    c.strokeStyle = fish.rarity === 4 ? 'rgba(255,217,79,0.95)' : 'rgba(255,255,255,0.65)';
    c.lineWidth = Math.max(1.4, len * (fish.rarity === 4 ? 0.024 : 0.014));
    c.beginPath(); c.moveTo(-len * 0.44, -hgt * 0.06);
    c.quadraticCurveTo(-len * 0.08, -hgt * 0.6, len * 0.36, -hgt * 0.3); c.stroke();
  }
  if (fish.pattern === 'stripes') {
    c.fillStyle = fish.fin; c.globalAlpha = alpha * 0.88;
    for (let i = 0; i < 5; i++) { c.save(); c.translate(-len * 0.3 + i * len * 0.16, 0); c.rotate(0.35); c.fillRect(-len * 0.035, -hgt * 0.7, len * 0.07, hgt * 1.4); c.restore(); }
  } else if (fish.pattern === 'stripe') {
    c.fillStyle = fish.fin; c.globalAlpha = alpha * 0.85; c.fillRect(-len * 0.5, -hgt * 0.09, len, hgt * 0.18);
  } else if (fish.pattern === 'spots' || fish.pattern === 'mottle') {
    c.fillStyle = fish.fin; c.globalAlpha = alpha * 0.58;
    for (let i = 0; i < 16; i++) {
      const px = -len * 0.38 + ((i * 37) % 80) / 100 * len * 0.8;
      const py = -hgt * 0.32 + ((i * 53) % 60) / 100 * hgt * 0.64;
      c.beginPath(); c.arc(px, py, len * (0.014 + (i % 3) * 0.007), 0, 7); c.fill();
    }
  } else if (fish.pattern === 'scales' || fish.pattern === 'plates') {
    c.strokeStyle = fish.fin; c.globalAlpha = alpha * 0.78; c.lineWidth = Math.max(1, len * 0.014);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 7; i++) {
      c.beginPath(); c.arc(-len * 0.34 + i * len * 0.13, -hgt * 0.24 + row * hgt * 0.24, len * 0.07, 0.2, 2.9); c.stroke();
    }
  } else if (fish.pattern === 'patches') {
    c.fillStyle = fish.fin; c.globalAlpha = alpha * 0.62;
    [[-0.25, -0.1, 0.13], [0.05, 0.12, 0.16], [0.32, -0.08, 0.11]].forEach(p => {
      c.beginPath(); c.ellipse(len * p[0], hgt * p[1], len * p[2], hgt * 0.3, 0.4, 0, 7); c.fill();
    });
  } else if (fish.pattern === 'lights') {
    for (let i = 0; i < 8; i++) {
      c.fillStyle = fish.fin; c.globalAlpha = alpha;
      c.shadowColor = fish.fin; c.shadowBlur = len * 0.045;
      c.beginPath(); c.arc(-len * 0.36 + i * len * 0.11, hgt * 0.16, Math.max(1.8, len * 0.019), 0, 7); c.fill();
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
  c.fillStyle = fish.silhouette ? '#22343e' : '#fff'; c.beginPath(); c.arc(len * 0.38, -hgt * 0.14, Math.max(2.6, len * 0.043), 0, 7); c.fill();
  c.fillStyle = INK; c.beginPath(); c.arc(len * 0.395, -hgt * 0.14, Math.max(1.5, len * 0.026), 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.95)';
  c.beginPath(); c.arc(len * 0.385, -hgt * 0.19, Math.max(1, len * 0.013), 0, 7); c.fill();
  c.fillStyle = 'rgba(20,40,50,0.5)';
  c.beginPath(); c.arc(len * 0.465, -hgt * 0.12, Math.max(1, len * 0.011), 0, 7); c.fill();
  c.strokeStyle = 'rgba(20,40,50,0.6)';
  c.beginPath(); c.arc(len * 0.47, hgt * 0.06, len * 0.045, 0.4, 2.4); c.stroke();
  c.restore();
}

function sunPos(G) {
  if (isNightWater(G.water)) return { x: 1080, y: 96, r: 30 };
  const t = clamp((G.hour - 5) / 15, 0, 1);
  return { x: 180 + t * 820, y: Math.max(70, 250 - Math.sin(t * Math.PI) * 175), r: 42 };
}
function drawSky(c, G) {
  const water = WATERS[G.water];
  const grad = c.createLinearGradient(0, 0, 0, SURFACE_Y);
  const dusk = G.hour > 17.5 || G.hour < 6.5;
  grad.addColorStop(0, dusk && !isNightWater(G.water) ? '#6a5a9e' : water.sky[0]);
  grad.addColorStop(0.55, dusk && !isNightWater(G.water) ? '#c97e8a' : water.sky[1]);
  grad.addColorStop(1, dusk && !isNightWater(G.water) ? '#f7b877' : water.sky[1]);
  c.fillStyle = grad; c.fillRect(0, 0, W, SURFACE_Y + 2);
  // sun / moon with halo rings
  const sun = sunPos(G);
  for (const [r, a] of [[sun.r * 2.6, 0.10], [sun.r * 1.8, 0.16], [sun.r * 1.3, 0.22]]) {
    c.fillStyle = water.sun; c.globalAlpha = a;
    c.beginPath(); c.arc(sun.x, sun.y, r, 0, 7); c.fill(); c.globalAlpha = 1;
  }
  c.save(); c.shadowColor = water.sun; c.shadowBlur = 46;
  c.fillStyle = water.sun; c.beginPath(); c.arc(sun.x, sun.y, sun.r, 0, 7); c.fill(); c.restore();
  if (isNightWater(G.water)) { // moon craters
    c.fillStyle = 'rgba(180,170,140,0.55)';
    for (const [dx, dy, r] of [[-10, -6, 6], [9, 8, 4.5], [12, -11, 3.4], [-4, 13, 3]]) {
      c.beginPath(); c.arc(sun.x + dx, sun.y + dy, r, 0, 7); c.fill();
    }
  }
  if (isNightWater(G.water) || dusk) {
    c.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 70; i++) { const x = (i * 173) % W, y = (i * 61) % 240; c.fillRect(x, y, i % 5 === 0 ? 3 : 2, 2); }
  }
  // clouds: shaded underside, lit crown (never flat grey cut-outs)
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + G.time * (6 + i * 2)) % (W + 260)) - 130, cy = 58 + (i % 3) * 44;
    c.fillStyle = G.weather === 'Storm' ? 'rgba(58,72,88,0.9)' : dusk ? 'rgba(214,150,158,0.85)' : 'rgba(196,220,232,0.9)';
    c.beginPath();
    c.ellipse(cx, cy + 7, 76, 20, 0, 0, 7); c.ellipse(cx - 44, cy + 13, 48, 14, 0, 0, 7); c.ellipse(cx + 48, cy + 12, 54, 16, 0, 0, 7);
    c.fill();
    c.fillStyle = G.weather === 'Storm' ? 'rgba(96,112,128,0.9)' : dusk ? 'rgba(255,226,205,0.95)' : 'rgba(255,255,255,0.95)';
    c.beginPath();
    c.ellipse(cx - 8, cy - 4, 62, 20, 0, 0, 7); c.ellipse(cx - 46, cy + 4, 40, 14, 0, 0, 7); c.ellipse(cx + 42, cy + 3, 46, 16, 0, 0, 7);
    c.fill();
  }
  // horizon glow where sky meets water
  const glow = c.createLinearGradient(0, SURFACE_Y - 46, 0, SURFACE_Y + 2);
  glow.addColorStop(0, 'rgba(255,214,150,0)');
  glow.addColorStop(1, dusk ? 'rgba(255,190,120,0.4)' : 'rgba(255,255,240,0.22)');
  c.fillStyle = glow; c.fillRect(0, SURFACE_Y - 46, W, 48);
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
    c.fillStyle = isNightWater(G.water) ? 'rgba(90,130,190,0.5)' : 'rgba(34,70,48,0.75)';
    c.beginPath();
    c.moveTo(x, base - hgt); c.lineTo(x - hgt * 0.32, base - hgt * 0.4); c.lineTo(x - hgt * 0.18, base - hgt * 0.4);
    c.lineTo(x - hgt * 0.4, base); c.lineTo(x + hgt * 0.4, base); c.lineTo(x + hgt * 0.18, base - hgt * 0.4);
    c.lineTo(x + hgt * 0.32, base - hgt * 0.4); c.closePath(); c.fill();
  }
  // trees / mangroves / ice / coral silhouettes
  for (let i = 0; i < 14; i++) {
    const x = 40 + i * 94 + (i % 3) * 17, base = SURFACE_Y - 16 - Math.abs(Math.sin(x * 0.008 + G.water * 2)) * 52;
    if (isIceWater(G.water)) {
      c.fillStyle = 'rgba(255,255,255,0.92)';
      c.beginPath(); c.moveTo(x - 26, SURFACE_Y); c.lineTo(x, base - 54); c.lineTo(x + 30, SURFACE_Y); c.closePath(); c.fill();
    } else if (isNightWater(G.water)) {
      c.strokeStyle = 'rgba(120,160,220,0.5)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x, SURFACE_Y); c.lineTo(x + 8, base - 20); c.stroke();
    } else {
      c.strokeStyle = 'rgba(38,66,44,0.9)'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(x, SURFACE_Y); c.quadraticCurveTo(x + 4, base + 20, x, base); c.stroke();
      c.fillStyle = isMangroveWater(G.water) ? 'rgba(30,110,76,0.95)' : 'rgba(46,102,60,0.95)';
      c.beginPath(); c.arc(x, base - 12, 24 + (i % 4) * 5, 0, 7); c.arc(x - 18, base, 17, 0, 7); c.arc(x + 18, base, 18, 0, 7); c.fill();
      c.fillStyle = dusk ? 'rgba(150,180,92,0.75)' : 'rgba(110,190,110,0.7)';
      c.beginPath(); c.arc(x - 8, base - 22, 13 + (i % 3) * 4, 0, 7); c.arc(x + 12, base - 10, 10, 0, 7); c.fill();
      c.fillStyle = 'rgba(20,52,34,0.55)';
      c.beginPath(); c.arc(x + 6, base + 2, 15, 0, 7); c.fill();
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
  grad.addColorStop(0, water.water[0]); grad.addColorStop(0.3, water.water[1]);
  grad.addColorStop(0.72, shade(water.water[1], 0.55)); grad.addColorStop(1, '#081e2a');
  c.fillStyle = grad; c.fillRect(0, SURFACE_Y, W, H - SURFACE_Y);
  // soft depth bands so the column reads as water, not a flat wash
  for (let i = 0; i < 4; i++) {
    c.fillStyle = `rgba(255,255,255,${0.05 - i * 0.01})`;
    c.fillRect(0, SURFACE_Y + 52 + i * 82, W, 26);
  }
  // light rays
  c.save(); c.globalAlpha = isNightWater(G.water) ? 0.05 : 0.13; c.fillStyle = '#fffbe8';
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
  if (!isNightWater(G.water)) {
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
    if (isCoralWater(G.water) && i % 3 === 0) {
      c.strokeStyle = ['#f28a9a', '#f2b84b', '#c98af2'][i % 3]; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, H - 26); c.quadraticCurveTo(x + sway, H - 74, x - 12 + sway, H - 104); c.stroke();
      c.beginPath(); c.moveTo(x, H - 44); c.quadraticCurveTo(x + 18, H - 72, x + 26 + sway, H - 92); c.stroke();
    } else {
      c.strokeStyle = isNightWater(G.water) ? 'rgba(90,200,220,0.55)' : 'rgba(46,140,96,0.8)';
      c.lineWidth = 5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, H - 18);
      c.quadraticCurveTo(x + sway, H - 84, x + sway * 1.7, H - 128 - (i % 4) * 18); c.stroke();
    }
  }
  if (isPondWater(G.water)) { // lily pads + one lotus, foreground pond dressing
    for (const [lx, ly, lr] of [[356, 452, 34], [452, 486, 26], [872, 470, 30], [946, 428, 22], [612, 500, 24]]) {
      c.fillStyle = 'rgba(38,110,66,0.92)';
      c.beginPath(); c.ellipse(lx, ly, lr, lr * 0.34, 0, 0.35, 6.0); c.lineTo(lx, ly); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(150,220,160,0.7)'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(lx, ly, lr, lr * 0.34, 0, 0.35, 6.0); c.stroke();
      c.strokeStyle = 'rgba(20,70,44,0.6)'; c.lineWidth = 1.6;
      for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + k * lr * 0.36, ly - lr * 0.24 + Math.abs(k) * 2); c.stroke(); }
    }
    c.fillStyle = '#f6a8c1';
    for (const a of [-0.7, -0.35, 0, 0.35, 0.7]) {
      c.save(); c.translate(872, 462); c.rotate(a);
      c.beginPath(); c.ellipse(0, -11, 6, 13, 0, 0, 7); c.fill(); c.restore();
    }
    c.fillStyle = '#ffd94f'; c.beginPath(); c.arc(872, 460, 5, 0, 7); c.fill();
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
    const lit = isNightWater(G.water) || G.hour > 17 || G.hour < 7;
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
    const lenNow = clamp(152 + G.fight.kg * 7.2, 176, 322);
    target = { x: target.x - lenNow * 0.5, y: target.y - leapNow * 88 + lenNow * 0.06 };
  }
  // a fought fish pulls the line straight: near-zero sag, dark underlay + bright core
  const sag = G.fight ? clamp(24 - G.fight.tension * 0.34, 2, 22) : 30;
  const linePath = () => {
    c.beginPath(); c.moveTo(tip.tipX, tip.tipY);
    c.quadraticCurveTo((tip.tipX + target.x) / 2, (tip.tipY + target.y) / 2 + sag * 2, target.x, target.y);
  };
  c.lineCap = 'round';
  const inGold = G.fight && G.fight.tension >= 42 && G.fight.tension <= 72;
  if (inGold) { // the taut line itself glows gold while tension sits in the band
    c.strokeStyle = 'rgba(242,184,75,0.4)'; c.lineWidth = 10; linePath(); c.stroke();
  }
  c.strokeStyle = 'rgba(10,28,38,0.72)'; c.lineWidth = G.fight ? 6.4 : 3.6; linePath(); c.stroke();
  c.strokeStyle = G.fight && G.fight.tension > G.fight.safeLimit ? '#ff7a5e'
    : inGold ? '#ffe9a8' : 'rgba(255,252,238,0.98)';
  c.lineWidth = G.fight ? 3.6 : 2; linePath(); c.stroke();
  if (G.fight) { // hook glint at the mouth: the line visibly ends IN the fish
    c.fillStyle = '#ffd94f'; c.beginPath(); c.arc(target.x, target.y, 6.4, 0, 7); c.fill();
    c.strokeStyle = 'rgba(90,60,10,0.95)'; c.lineWidth = 2.2; c.stroke();
    c.strokeStyle = 'rgba(255,217,79,0.75)'; c.lineWidth = 2;
    c.beginPath(); c.arc(target.x, target.y, 11, 0, 7); c.stroke();
  }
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
    const len = clamp(152 + f.kg * 7.2, 176, 322);
    // soft dark scrim behind the leap: separates the silhouette from trees/sky at any size
    const scrim = c.createRadialGradient(fx, fy, len * 0.1, fx, fy, len * 0.72);
    scrim.addColorStop(0, 'rgba(8,26,36,0.42)'); scrim.addColorStop(1, 'rgba(8,26,36,0)');
    c.fillStyle = scrim;
    c.beginPath(); c.ellipse(fx, fy, len * 0.72, len * 0.4, -0.3, 0, 7); c.fill();
    drawFishShape(c, f.fish, fx, fy, len, -0.16 - leap * 0.38 + Math.sin(G.time * 9) * 0.05, -1);
    // splash crown: droplets on ballistic arcs + foam ring
    for (let i = 0; i < 34; i++) {
      const a = -Math.PI * (0.06 + (i % 15) * 0.062), r = 24 + (i * 29) % 88 + leap * 48;
      const dx = fx + Math.cos(a) * r, dy = SURFACE_Y - 4 + Math.sin(a) * r * 0.66;
      c.fillStyle = `rgba(255,255,255,${0.55 + (i % 4) * 0.13})`;
      c.beginPath(); c.ellipse(dx, dy, 3.2 + (i % 3) * 1.8, 4.6 + (i % 4) * 1.7, a + Math.PI / 2, 0, 7); c.fill();
    }
    c.fillStyle = 'rgba(255,255,255,0.34)'; // foam crown where the body broke the surface
    for (let i = 0; i < 9; i++) {
      const cx2 = fx - 72 + i * 18, ch = 7 + ((i * 37) % 13) + leap * 7;
      c.beginPath(); c.moveTo(cx2 - 9, SURFACE_Y + 4); c.lineTo(cx2, SURFACE_Y - ch); c.lineTo(cx2 + 9, SURFACE_Y + 4); c.closePath(); c.fill();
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
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 4;
    c.beginPath(); c.ellipse(fx, SURFACE_Y + 5, 82 + leap * 44, 14, 0, 0, 7); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 2.6;
    c.beginPath(); c.ellipse(fx, SURFACE_Y + 8, 116 + leap * 52, 19, 0, 0, 7); c.stroke();
    // name plate over the fish: species + weight + rarity, readable at thumbnail size
    const label = `${f.fish.name} · ${f.kg.toFixed(1)} kg · ${RARITY_NAMES[f.fish.rarity].toUpperCase()}`;
    // keep the plate clear of the oxygen panel (left) and the Day Log (right):
    // shrink the label to the free span, then clamp its centre inside that span
    const plateLeft = G.mode === 'expedition' && G.expedition ? 392 : 24;
    const platePad = f.fish.rarity === 4 ? 84 : 44;
    let plateSize = 24;
    c.font = `800 ${plateSize}px "Trebuchet MS", Verdana, sans-serif`;
    while (plateSize > 17 && c.measureText(label).width + platePad > 978 - plateLeft) {
      plateSize -= 0.5;
      c.font = `800 ${plateSize}px "Trebuchet MS", Verdana, sans-serif`;
    }
    const tw = c.measureText(label).width + platePad;
    const plateY = Math.max(92, fy - len * 0.34 - 50);
    const pcx = clamp(fx, plateLeft + tw / 2, 978 - tw / 2);
    panel(c, pcx - tw / 2, plateY, tw, 44, 0.96);
    if (f.fish.rarity === 4) {
      c.strokeStyle = '#ffd94f'; c.lineWidth = 3.4; rr(c, pcx - tw / 2, plateY, tw, 44, 14); c.stroke();
      drawCharmGem(c, pcx - tw / 2 + 22, plateY + 22, 10, '#ffd94f');
      drawCharmGem(c, pcx + tw / 2 - 22, plateY + 22, 10, '#ffd94f');
    }
    shadowText(c, label, pcx, plateY + 23, plateSize, RARITY_COLORS[f.fish.rarity], 'center');
    if (f.tell !== 0) {
      const dir = f.tell < 0 ? '<< SURGE LEFT — LEAN RIGHT (D)' : 'SURGE RIGHT — LEAN LEFT (A) >>';
      panel(c, 400, 460, 480, 44, 0.96);
      c.strokeStyle = 'rgba(255,217,79,0.9)'; c.lineWidth = 2.6; rr(c, 400, 460, 480, 44, 14); c.stroke();
      text(c, dir, 640, 483, 21, '#ffd94f', 'center', 800);
    }
  }
}

function drawShadows(c, G) {
  for (const s of G.shadows) {
    const fish = FISH[s.fishId];
    const interested = s.state !== 'wander';
    drawFishShape(c, fish, s.x, s.y, s.len * 1.02, s.dir > 0 ? 0.04 : Math.PI - 0.04, 1, interested ? 0.96 : 0.56);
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
  panel(c, 14, 12, 1252, 58, 0.95);
  shadowText(c, 'TIDELEDGER', 28, 41, 24, '#ffe8b4');
  fitText(c, WATERS[G.water].name, 212, 30, 298, 18.5, PAPER, 'left', 800);
  const exp = G.mode === 'expedition' ? G.expedition : null;
  const sub = G.mode === 'career' ? `Career Season · Day ${G.profile.day} · Season ${G.profile.stats.careerCoins}/6000 coins` :
    G.mode === 'tournament' ? `Tournament · ${Math.max(0, Math.ceil(G.timeLeft))}s left · Score ${Math.round(G.tourneyScore)}` :
    G.mode === 'storm' ? `Storm Chase · ${G.weather} holds all day · hazard pay x1.2 · land ${G.dayTarget}` :
    G.mode === 'golden' ? `Golden Hour Rush · light held · ${Math.max(0, Math.ceil(G.timeLeft))}s left · prices x1.5` :
    exp ? `Deep Expedition · Band ${exp.band + 1}/${EXPEDITION_BANDS.length} · ${EXPEDITION_BANDS[exp.band].depthM} m · pressure x${EXPEDITION_BANDS[exp.band].pressure}` :
    G.mode === 'legend' ? `Legend Hunt · golden hour · land 1 Legend before dark · ${G.dayCatch.length}/8 kept` :
    G.mode === 'night' ? `Night Ledger · moonlit · bite x1.15 · prices x1.15 · land ${G.dayTarget} before 23:54` :
    G.mode === 'zen' ? `Daily Zen · Stillwater Breath · quiet streak x${G.zenStreak || 0} · basket of ${G.dayTarget}` :
    `${modeById(G.mode).name} · Day ${G.profile.day}`;
  fitText(c, sub, 212, 54, 298, 13.5, '#d3edf5', 'left', 700);
  const hudSeg = (str, x, maxW, size, color) => {
    fitText(c, str, x + 2, 43, maxW, size, 'rgba(10,30,40,0.55)', 'left', 800);
    fitText(c, str, x, 41, maxW, size, color, 'left', 800);
  };
  if (exp) {
    hudSeg(`HAUL ${G.dayCatch.length} fish`, 520, 136, 20, '#8fe39b');
    hudSeg(`${G.dayKg.toFixed(1)} kg`, 664, 84, 19, PAPER);
    hudSeg(`AT RISK ${G.dayCoins} coins`, 756, 236, 20, '#ffa894');
  } else {
    hudSeg(`CAUGHT ${G.dayCatch.length}/${G.dayTarget}`, 520, 136, 20, '#8fe39b');
    hudSeg(`${G.dayKg.toFixed(1)} kg`, 664, 84, 19, PAPER);
    hudSeg(`DAY WORTH ${G.dayCoins} coins`, 756, 236, 20, '#ffc95e');
  }
  hudSeg(`Purse ${G.profile.coins}`, 1002, 104, 17, PAPER);
  fitText(c, `${formatClock(G.hour)} ${G.weather}`, 1248, 41, 136, 17, '#d3edf5', 'right', 800);
  c.fillStyle = 'rgba(255,255,255,0.18)'; rr(c, 14, 74, 1252, 7, 4); c.fill();
  c.fillStyle = GOLD; rr(c, 14, 74, 1252 * clamp((G.hour - 5) / 15, 0, 1), 7, 4); c.fill();
}

function drawDayLog(c, G) {
  const x = 990, y = 92, w = 276, h = 388;
  panel(c, x, y, w, h, 0.95);
  const expedition = G.mode === 'expedition' && G.expedition;
  fitText(c, expedition ? 'EXPEDITION HOLD' : 'DAY LOG', x + 18, y + 25, 184, 21.5, '#ffe8b4', 'left', 800);
  text(c, expedition ? 'haul at risk until you surface' : 'what today is worth', x + 18, y + 47, 13.5, '#bfe0ea', 'left', 600);
  text(c, `${G.dayCatch.length} fish`, x + w - 18, y + 25, 17, '#7fd48a', 'right', 800);
  c.strokeStyle = 'rgba(255,232,180,0.4)'; c.beginPath(); c.moveTo(x + 18, y + 60); c.lineTo(x + w - 18, y + 60); c.stroke();
  const rows = G.dayCatch.slice(-7);
  if (!rows.length) text(c, 'No fish yet. Cast!', x + 18, y + 88, 15, '#bfe0ea');
  rows.forEach((entry, i) => {
    const f = FISH[entry.fishId], ry = y + 82 + i * 30;
    if (i % 2 === 0) { c.fillStyle = 'rgba(255,255,255,0.055)'; rr(c, x + 8, ry - 15, w - 16, 30, 8); c.fill(); }
    c.fillStyle = RARITY_COLORS[f.rarity];
    c.beginPath(); c.arc(x + 16, ry, 3.4, 0, 7); c.fill();
    drawFishShape(c, f, x + 44, ry, 52, 0, 1);
    c.font = '800 17px "Trebuchet MS", Verdana, sans-serif';
    const priceW = c.measureText(`${entry.coins}c`).width;
    fitText(c, f.name, x + 76, ry - 7, w - 18 - priceW - 84, 16.5, PAPER, 'left', 800);
    text(c, `${entry.kg.toFixed(1)} kg`, x + 76, ry + 10, 14, '#cfe9f2', 'left', 700);
    text(c, `${entry.coins}c`, x + w - 18, ry, 17.5, '#ffc95e', 'right', 800);
  });
  // journal completion + charms owned: the long game, always in frame
  const j = journalOf(G), owned = ownedCharmCounts(G);
  fitText(c, `JOURNAL ${j.done}/${j.total} \u00b7 ${Math.round(j.frac * 100)}%`, x + 18, y + 290, 146, 14, PAPER, 'left', 800);
  fitText(c, `CHARMS ${owned.size}/${CHARMS.length}`, x + w - 18, y + 290, 92, 14, GOLD, 'right', 800);
  c.fillStyle = 'rgba(255,255,255,0.16)'; rr(c, x + 18, y + 302, w - 36, 7, 4); c.fill();
  if (j.frac > 0) { c.fillStyle = '#7fd48a'; rr(c, x + 18, y + 302, Math.max(7, (w - 36) * j.frac), 7, 4); c.fill(); }
  const ty = y + h - 52;
  c.strokeStyle = 'rgba(255,232,180,0.4)'; c.beginPath(); c.moveTo(x + 18, ty - 16); c.lineTo(x + w - 18, ty - 16); c.stroke();
  fitText(c, `TOTAL ${G.dayCatch.length} fish · ${G.dayKg.toFixed(1)} kg`, x + 18, ty, w - 36, 16.5, PAPER, 'left', 800);
  c.font = '800 26px "Trebuchet MS", Verdana, sans-serif';
  const coinsW = Math.min(152, c.measureText(`${G.dayCoins} coins`).width);
  fitText(c, `${G.dayCoins} coins`, x + 18, ty + 27, 152, 26, expedition ? '#ffa894' : '#ffc95e', 'left', 800);
  const sideMax = w - 36 - coinsW - 10;
  if (expedition) {
    fitText(c, G.expedition.trenchCatch ? 'Ninth Deep catch aboard!' : 'No Trench catch yet',
      x + w - 18, ty + 27, sideMax, 12, G.expedition.trenchCatch ? '#8fe39b' : '#cfe9f2', 'right', 700);
  } else {
    const quest = COMMISSIONS.find(q => !G.profile.questsDone.includes(q.id));
    if (quest) fitText(c, `Next: ${quest.name}`, x + w - 18, ty + 27, sideMax, 12, '#cfe9f2', 'right', 600);
  }
}

// Oxygen tank + depth ladder, always visible during an expedition.
function drawExpeditionBar(c, G) {
  const exp = G.expedition; if (!exp) return;
  const band = EXPEDITION_BANDS[exp.band];
  panel(c, 24, 92, 356, 90, 0.95);
  text(c, `OXYGEN ${Math.ceil(exp.oxygen)}/${exp.maxOxygen}`, 42, 112, 19.5,
    exp.oxygen <= 25 ? '#ff7a5e' : '#bfe0ea', 'left', 800);
  text(c, `${band.depthM} m · x${band.haulBonus} haul`, 362, 112, 16, GOLD, 'right', 800);
  c.fillStyle = 'rgba(255,255,255,0.16)'; rr(c, 42, 124, 320, 15, 8); c.fill();
  const frac = clamp(exp.oxygen / exp.maxOxygen, 0, 1);
  c.fillStyle = exp.oxygen <= 25 ? '#e84f42' : exp.oxygen <= 50 ? GOLD : '#5fb8e8';
  if (frac > 0) { rr(c, 42, 124, Math.max(15, 320 * frac), 15, 8); c.fill(); }
  // depth ladder: every band, lit to current depth, Trench marked
  const bands = EXPEDITION_BANDS.length, bw = (320 - (bands - 1) * 7) / bands;
  for (let i = 0; i < bands; i++) {
    const bx = 42 + i * (bw + 7);
    c.fillStyle = i < exp.band ? 'rgba(95,184,232,0.75)' : i === exp.band ? GOLD : 'rgba(255,255,255,0.14)';
    rr(c, bx, 146, bw, 14, 5); c.fill();
    text(c, `${i + 1}`, bx + bw / 2, 153, 11.5, i <= exp.band ? INK : '#8fb6c4', 'center', 800);
  }
  text(c, exp.band === lastBand() ? 'Ninth Deep — surface to win (U)' : 'N descend · U surface & bank',
    42, 173, 13, '#bfe0ea', 'left', 600);
}

// The gamble, stated plainly: descend for richer bands, stay, or surface and bank it all.
function drawExpeditionChoice(c, G) {
  const exp = G.expedition; if (!exp) return;
  const f = expeditionForecast(exp);
  const band = EXPEDITION_BANDS[exp.band];
  c.fillStyle = 'rgba(8,26,36,0.45)'; c.fillRect(0, 0, W, H);
  panel(c, 300, 176, 680, 372, 0.97);
  shadowText(c, exp.band === lastBand() ? 'THE TRENCH FLOOR' : `BAND ${exp.band + 1} OF ${EXPEDITION_BANDS.length} — ${band.depthM} m`, 640, 220, 32, '#ffe8b4', 'center');
  text(c, `${WATERS[Math.min(exp.band, lastWater())].name} · pressure x${band.pressure} · haul bonus x${band.haulBonus}`, 640, 252, 16, '#bfe0ea', 'center', 700);
  text(c, `Haul in the hold: ${exp.haulCount} fish · ${exp.haulKg.toFixed(1)} kg · ${exp.haulCoins} coins AT RISK`, 640, 290, 19, '#ff9a8a', 'center', 800);
  text(c, `Oxygen ${Math.ceil(exp.oxygen)}/${exp.maxOxygen} · ${exp.trenchCatch ? 'Trench catch aboard — surfacing WINS' : 'no Trench catch yet — surfacing banks, but does not win'}`,
    640, 322, 15.5, exp.trenchCatch ? '#7fd48a' : PAPER, 'center', 700);
  if (exp.band < lastBand()) {
    text(c, f.canDescend
      ? `Descend costs ${f.descendCost} oxygen + ${f.nextCastCost} to cast — reserve after: ${Math.floor(f.reserveAfterDescend)}. Next band pays x${f.nextBonus}.`
      : `Not enough oxygen to descend and cast (needs over ${f.descendCost + f.nextCastCost}).`,
      640, 352, 15, f.canDescend ? '#d8ecf2' : '#ff9a8a', 'center', 600);
  } else {
    text(c, 'Every extra cast down here burns 6 oxygen and risks the whole haul.', 640, 352, 15, '#d8ecf2', 'center', 600);
  }
  text(c, 'Run out of oxygen underwater and the entire haul is lost.', 640, 380, 15, '#ff9a8a', 'center', 700);
  const buttons = [
    [330, exp.band < lastBand() ? 'D — DESCEND' : 'D — NO DEEPER', f.canDescend ? GOLD : '#5e7078'],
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
  panel(c, 14, 648, 1252, 58, 0.95);
  const bait = BAITS[G.profile.bait];
  fitText(c, `Bait: ${bait.name} x${G.profile.baitStock[bait.id] || 0} \u00b7 ${BAITS.length} kinds`, 30, 668, 560, 17, PAPER, 'left', 800);
  fitText(c, `${RODS[G.profile.gear.rod].name} \u00b7 ${REELS[G.profile.gear.reel].name} \u00b7 ${LINES[G.profile.gear.line].name}`, 30, 692, 560, 13.5, '#bfe0ea', 'left', 600);
  const hints = {
    aim: G.mode === 'expedition'
      ? 'HOLD + RELEASE cast · 1-4 depth · N descend · U surface · S shop'
      : G.mode === 'storm' ? 'STORM CHASE · land 10 before night · HOLD + RELEASE cast · 1-4 depth · B bait'
      : G.mode === 'golden' ? 'GOLDEN RUSH · land 6 before the light goes · HOLD + RELEASE cast · 1-4 depth'
      : 'MOUSE aim · HOLD + RELEASE cast · 1-4 depth · B bait · S shop · C codex · T charms',
    cast: 'Cast away...',
    wait: 'W work lure depth · SPACE twitch · R reel in · watch the shadows',
    bite: 'BITE! Press SPACE / CLICK in the ring!',
    fight: 'HOLD reel · release to ease · A/D lean vs tell · keep tension GOLD',
    landed: G.mode === 'expedition' ? 'K keep in hold (at risk) · X release' : 'K keep & sell · X release for codex credit',
    expeditionChoice: 'D descend · F fish on · U surface & bank the haul',
  };
  fitText(c, hints[G.phase] || hints.aim, 1232, 677, 636, 16.5, '#ffe8b4', 'right', 800);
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
    const f = G.fight, x = 344, y = 544, w = 592;
    panel(c, x - 16, y - 34, w + 32, 92, 0.96);
    text(c, 'LINE TENSION', x, y - 15, 16.5, '#d3edf5', 'left', 800);
    text(c, `Distance ${Math.max(0, f.distance).toFixed(0)} m \u00b7 Fish stamina ${Math.max(0, Math.round(f.stamina))}`, x + w, y - 15, 15.5, PAPER, 'right', 800);
    c.fillStyle = 'rgba(255,255,255,0.18)'; rr(c, x, y, w, 26, 13); c.fill();
    // danger zone past the snap limit, then the golden band as the brightest thing on the bar
    c.fillStyle = 'rgba(232,79,66,0.5)';
    rr(c, x + w * (f.safeLimit / 112), y, w * (1 - f.safeLimit / 112), 26, 8); c.fill();
    const goldGrad = c.createLinearGradient(x + w * 0.42, y, x + w * 0.72, y);
    goldGrad.addColorStop(0, '#f2b84b'); goldGrad.addColorStop(0.5, '#ffe27a'); goldGrad.addColorStop(1, '#f2b84b');
    c.fillStyle = goldGrad; rr(c, x + w * 0.42, y - 3, w * 0.3, 32, 9); c.fill();
    c.strokeStyle = '#fff3c4'; c.lineWidth = 2.4; rr(c, x + w * 0.42, y - 3, w * 0.3, 32, 9); c.stroke();
    c.fillStyle = '#ff5e42'; rr(c, x + w * (f.safeLimit / 112) - 2, y - 6, 5, 38, 2); c.fill();
    const tx = x + w * clamp(f.tension / 112, 0, 1);
    c.fillStyle = f.tension > f.safeLimit ? '#ff5e42' : f.tension >= 42 && f.tension <= 72 ? '#ffd94f' : '#fff8e8';
    c.beginPath(); c.arc(tx, y + 13, 15.5, 0, 7); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.stroke();
    c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(tx, y + 13, 15.5, 0, 7); c.stroke();
    text(c, 'SLACK', x + 8, y + 44, 14.5, '#d3edf5', 'left', 800);
    text(c, 'GOLDEN BAND = Ledger x' + (1 + Math.min(0.5, f.golden * 0.03)).toFixed(2), x + w / 2, y + 44, 16, GOLD, 'center', 800);
    text(c, 'SNAP', x + w - 8, y + 44, 14.5, '#ff9a8a', 'right', 800);
    if (f.fray > 1) text(c, `LINE FRAYING ${Math.round(f.fray / 8 * 100)}%`, x + w / 2, y - 52, 17, '#ff7a5e', 'center', 800);
    if (f.slack > 0.4) text(c, 'TOO SLACK — HOOK SLIPPING!', x + w / 2, y - 52, 17, '#ffd94f', 'center', 800);
  }
}

function drawToasts(c, G) {
  const top = bannerShown(G) ? (G.mode === 'expedition' ? 252 : 154) : 96;
  G.toasts.slice(-3).forEach((toast, i) => {
    const y = top + i * 44;
    panel(c, 24, y, 430, 38, 0.9);
    fitText(c, toast, 40, y + 20, 398, 15.5, '#ffe8b4', 'left', 700);
  });
  if (G.message) {
    c.font = '800 22px "Trebuchet MS", Verdana, sans-serif';
    const banner = bannerShown(G), cx = banner ? 724 : 640; // clear of the event banner
    const w = Math.min(banner ? 548 : 920, c.measureText(G.message).width + 44);
    panel(c, cx - w / 2, 96, w, 44, 0.9);
    fitText(c, G.message, cx, 119, w - 32, 22, PAPER, 'center', 800);
  }
}

function drawTitle(c, G) {
  c.fillStyle = 'rgba(8,26,36,0.42)'; c.fillRect(0, 0, W, H);
  panel(c, 240, 12, 800, 696, 0.94);
  shadowText(c, 'TIDELEDGER', 640, 56, 50, '#ffe8b4', 'center');
  text(c, 'Read the water. Land the legend.', 640, 90, 19, '#bfe0ea', 'center', 700);
  // depth strip: the whole game on two thumbnail-legible lines
  c.fillStyle = 'rgba(242,184,75,0.16)'; rr(c, 290, 104, 700, 58, 12); c.fill();
  c.strokeStyle = 'rgba(242,184,75,0.65)'; c.lineWidth = 2; rr(c, 290, 104, 700, 58, 12); c.stroke();
  fitText(c, depthLines()[0], 640, 123, 676, 22, GOLD, 'center', 800);
  fitText(c, depthLines()[1], 640, 149, 676, 22, PAPER, 'center', 800);
  text(c, 'Cast, work the lure, read the tell, keep the line in the golden band.', 640, 182, 15.5, '#d8ecf2', 'center', 600);
  text(c, 'Every catch is counted in the Day Log \u2014 sell it, release it, complete the codex.', 640, 204, 15.5, '#d8ecf2', 'center', 600);
  fitText(c, [`${RIVALS.length} rival anglers`, `${WEATHERS.length} weathers`,
    EVENTS.length ? `${EVENTS.length} day events` : '', TRAITS.length ? `${TRAITS.length} fish traits` : '',
    `${EXPEDITION_BANDS.length} expedition depth bands`].filter(Boolean).join(' \u00b7 '),
    640, 226, 720, 15, '#bfe0ea', 'center', 700);
  text(c, `CHOOSE YOUR MODE \u2014 ${ALL_MODES.length} WAYS TO FISH THE LEDGER`, 640, 250, 14.5, GOLD, 'center', 800);
  const rows = TITLE_MODE_ROWS;
  ALL_MODES.forEach((mode, i) => {
    const y = rows.top + i * rows.pitch + rows.rowH / 2, selected = G.mode === mode.id;
    c.fillStyle = selected ? 'rgba(242,184,75,0.28)' : 'rgba(255,255,255,0.07)';
    rr(c, rows.x, y - rows.rowH / 2, rows.w, rows.rowH, 12); c.fill();
    if (selected) { c.strokeStyle = GOLD; c.lineWidth = 2.4; rr(c, rows.x, y - rows.rowH / 2, rows.w, rows.rowH, 12); c.stroke(); }
    fitText(c, `${i + 1}. ${mode.name}`, rows.x + 26, y - 8, rows.w - 48, 18, selected ? '#ffe8b4' : PAPER, 'left', 800);
    fitText(c, mode.tag, rows.x + 26, y + 12, rows.w - 48, 13, '#bfe0ea', 'left', 600);
  });
  fitText(c, `ENTER / CLICK to fish \u00b7 1-${ALL_MODES.length} choose mode \u00b7 H help \u00b7 V achievements \u00b7 T charms`, 640, 668, 740, 16, GOLD, 'center', 800);
}

function drawShop(c, G) {
  panel(c, 90, 82, 1100, 556, 0.96);
  shadowText(c, 'THE TACKLE SHOP', 126, 120, 40, '#ffe8b4');
  fitText(c, `codex ${Object.keys(G.profile.codex).length}/${FISH.length} \u00b7 quests ${G.profile.questsDone.length}/${COMMISSIONS.length} \u00b7 badges ${G.profile.achievements.length}/${ACHIEVEMENTS.length} \u00b7 charms ${ownedCharmCounts(G).size}/${CHARMS.length}`,
    1154, 120, 520, 16.5, '#d3edf5', 'right', 800);
  fitText(c, `Purse ${G.profile.coins} coins \u00b7 Day worth ${G.dayCoins} coins \u00b7 ${gearCount()} tackle upgrades + ${BAITS.length} baits \u00b7 TAB shelf \u00b7 arrows + ENTER buy \u00b7 ESC close`,
    126, 150, 1028, 16.5, '#e6f4f8', 'left', 800);
  const tabs = [`Rods (${RODS.length})`, `Reels (${REELS.length})`, `Lines (${LINES.length})`, `Baits (${BAITS.length})`];
  tabs.forEach((tab, i) => {
    const x = 126 + i * 196;
    c.fillStyle = G.shopTab === i ? 'rgba(242,184,75,0.42)' : 'rgba(255,255,255,0.09)';
    rr(c, x, 166, 184, 40, 10); c.fill();
    if (G.shopTab === i) { c.fillStyle = GOLD; rr(c, x + 16, 200, 152, 4, 2); c.fill(); }
    fitText(c, tab, x + 92, 187, 172, 19.5, G.shopTab === i ? '#ffe8b4' : PAPER, 'center', 800);
  });

  if (G.shopTab === 3) {
    // Bait wall, windowed 7 x 6 around the selection so all kinds stay reachable.
    const win = pageWindow(G.selection, BAITS.length, 42);
    text(c, `BAIT WALL \u2014 all ${BAITS.length} kinds, matched to water + depth. ENTER buys 5 and ties it on.`,
      126, 230, 17, '#ffe8b4', 'left', 800);
    text(c, `${win.start + 1}\u2013${win.end} of ${BAITS.length} \u00b7 page ${win.page + 1}/${win.pages}`,
      1154, 230, 15, '#bfe0ea', 'right', 700);
    BAITS.slice(win.start, win.end).forEach((bait, k) => {
      const i = win.start + k, col = k % 7, row = Math.floor(k / 7);
      const x = 126 + col * 147, y = 244 + row * 58;
      const selected = G.selection === i;
      const tied = G.profile.bait === bait.id;
      c.fillStyle = selected ? 'rgba(242,184,75,0.32)' : 'rgba(255,255,255,0.06)';
      rr(c, x, y, 139, 54, 10); c.fill();
      if (selected || tied) {
        c.strokeStyle = tied ? '#7fd48a' : GOLD; c.lineWidth = 2.4; rr(c, x, y, 139, 54, 10); c.stroke();
      }
      c.fillStyle = (WATERS[bait.water] || WATERS[0]).water[0];
      c.beginPath(); c.arc(x + 14, y + 15, 6, 0, 7); c.fill();
      fitText(c, bait.name, x + 81, y + 15, 108, 15, PAPER, 'center', 800);
      fitText(c, `${(WATERS[bait.water] || WATERS[0]).name.split(' ')[0]} \u00b7 ${['Surface', 'Shallows', 'Midwater', 'Deep'][bait.depth] || ''}`,
        x + 70, y + 32, 130, 12.5, '#bfe0ea', 'center', 600);
      fitText(c, `${bait.price}c x5 \u00b7 stock ${G.profile.baitStock[bait.id] || 0}${tied ? ' \u00b7 TIED' : ''}`,
        x + 70, y + 47, 130, 13.5, tied ? '#7fd48a' : GOLD, 'center', 800);
    });
    const sel = BAITS[G.selection];
    if (sel) fitText(c, `${sel.name} \u2014 ${(WATERS[sel.water] || WATERS[0]).name}, ${['Surface', 'Shallows', 'Midwater', 'Deep'][sel.depth] || ''} \u00b7 ${sel.price}c for 5 \u00b7 stock ${G.profile.baitStock[sel.id] || 0} \u00b7 arrows browse all ${BAITS.length}`,
      640, 612, 1028, 15.5, '#ffe8b4', 'center', 700);
    return;
  }

  const tables = [RODS, REELS, LINES];
  const kinds = ['rod', 'reel', 'line'];
  const table = tables[G.shopTab];
  const win = pageWindow(G.selection, table.length, 10); // 2 cols x 5 rows, windowed
  text(c, `${tabs[G.shopTab].split(' ')[0].toUpperCase()} \u2014 ${table.length} on this shelf, ${gearCount()} tackle upgrades in all`,
    126, 230, 18.5, '#ffe8b4', 'left', 800);
  text(c, `${win.start + 1}\u2013${win.end} of ${table.length} \u00b7 page ${win.page + 1}/${win.pages} \u00b7 arrows browse`,
    1154, 230, 15, '#bfe0ea', 'right', 700);
  table.slice(win.start, win.end).forEach((item, k) => {
    const i = win.start + k, col = k % 2, row = Math.floor(k / 2);
    const x = 126 + col * 528, y = 262 + row * 50;
    const owned = G.profile.ownedGear.includes(kinds[G.shopTab] + item.id);
    const equipped = G.profile.gear[kinds[G.shopTab]] === item.id;
    const selected = G.selection === i;
    c.fillStyle = selected ? 'rgba(242,184,75,0.38)' : 'rgba(255,255,255,0.11)';
    rr(c, x, y - 22, 508, 46, 10); c.fill();
    if (selected) { c.strokeStyle = GOLD; c.lineWidth = 3.2; rr(c, x, y - 22, 508, 46, 10); c.stroke(); }
    fitText(c, item.name, x + 18, y - 6, 380, 19, PAPER, 'left', 800);
    const detail = G.shopTab === 0 ? `power x${item.power} \u00b7 cast x${item.cast}` :
      G.shopTab === 1 ? `drag x${item.drag} \u2014 holds tension in the golden band` :
      `strength ${item.strength} \u2014 raises the snap limit`;
    fitText(c, detail, x + 18, y + 13, 380, 14, '#d3edf5', 'left', 700);
    text(c, equipped ? 'EQUIPPED' : owned ? 'OWNED' : `${item.price}c`,
      x + 490, y, 17.5, equipped ? '#7fd48a' : owned ? '#8fb6c4' : G.profile.coins >= item.price ? GOLD : '#ff9a8a', 'right', 800);
  });
  // Bait wall strip stays visible on every shelf, windowed to the tied-on bait.
  const tiedIdx = Math.max(0, BAITS.findIndex(b => b.id === G.profile.bait));
  const baitStart = Math.floor(tiedIdx / 14) * 14;
  text(c, `BAIT WALL \u2014 ${BAITS.length} kinds matched to water + depth (TAB to Baits)`,
    126, 496, 17.5, '#ffe8b4', 'left', 800);
  text(c, `showing ${baitStart + 1}\u2013${Math.min(BAITS.length, baitStart + 14)} of ${BAITS.length}`,
    1154, 496, 14, '#bfe0ea', 'right', 700);
  BAITS.slice(baitStart, baitStart + 14).forEach((bait, k) => {
    const x = 126 + (k % 7) * 147, y = 506 + Math.floor(k / 7) * 48;
    const tied = G.profile.bait === bait.id;
    c.fillStyle = tied ? 'rgba(127,212,138,0.32)' : 'rgba(255,255,255,0.14)';
    rr(c, x, y, 139, 44, 9); c.fill();
    if (tied) { c.strokeStyle = '#7fd48a'; c.lineWidth = 2.2; rr(c, x, y, 139, 44, 9); c.stroke(); }
    c.fillStyle = (WATERS[bait.water] || WATERS[0]).water[0];
    c.beginPath(); c.arc(x + 14, y + 14, 5.5, 0, 7); c.fill();
    fitText(c, bait.name, x + 81, y + 14, 108, 14.5, PAPER, 'center', 800);
    fitText(c, `${bait.price}c \u00b7 stock ${G.profile.baitStock[bait.id] || 0} \u00b7 ${['Surface', 'Shallows', 'Midwater', 'Deep'][bait.depth] || ''}`,
      x + 70, y + 32, 130, 12.5, '#ffcf87', 'center', 800);
  });
  fitText(c, 'Gear changes the fight: rod power lands fish faster, reel drag holds tension, line strength raises the snap limit.',
    640, 618, 1028, 15.5, '#cfe9f2', 'center', 700);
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
  shadowText(c, `ACHIEVEMENTS \u2014 ${earned}/${ACHIEVEMENTS.length} earned`, 126, 120, 32, '#ffe8b4');
  const win = pageWindow(G.selection, ACHIEVEMENTS.length, 33); // 3 cols x 11 rows
  text(c, `Every badge states exactly what it takes. Arrows browse all ${ACHIEVEMENTS.length} \u00b7 ESC close`,
    126, 150, 15, '#bfe0ea', 'left', 600);
  text(c, `${win.start + 1}\u2013${win.end} of ${ACHIEVEMENTS.length} \u00b7 page ${win.page + 1}/${win.pages}`,
    1154, 150, 14, '#bfe0ea', 'right', 700);
  ACHIEVEMENTS.slice(win.start, win.end).forEach((ach, k) => {
    const i = win.start + k, col = k % 3, row = Math.floor(k / 3);
    const x = 126 + col * 356, y = 168 + row * 36;
    const done = G.profile.achievements.includes(i);
    const selected = G.selection === i;
    c.fillStyle = selected ? 'rgba(242,184,75,0.26)' : done ? 'rgba(127,212,138,0.13)' : 'rgba(255,255,255,0.045)';
    rr(c, x, y, 344, 34, 9); c.fill();
    if (selected) { c.strokeStyle = GOLD; c.lineWidth = 2; rr(c, x, y, 344, 34, 9); c.stroke(); }
    c.fillStyle = done ? GOLD : 'rgba(255,255,255,0.14)';
    c.beginPath(); c.arc(x + 19, y + 15, 10, 0, 7); c.fill();
    c.fillStyle = done ? '#c94f42' : 'rgba(255,255,255,0.10)';
    c.beginPath(); c.moveTo(x + 13, y + 22); c.lineTo(x + 19, y + 33); c.lineTo(x + 25, y + 22); c.closePath(); c.fill();
    if (done) {
      c.strokeStyle = INK; c.lineWidth = 2.4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x + 14.5, y + 15); c.lineTo(x + 17.5, y + 18.5); c.lineTo(x + 24, y + 10.5); c.stroke();
    }
    fitText(c, ach.name, x + 38, y + 11, 298, 14.5, done ? '#ffe8b4' : PAPER, 'left', 800);
    const lines = wrapText(c, ach.desc, 292, 11.5);
    fitText(c, lines[0] + (lines.length > 1 ? '\u2026' : ''), x + 38, y + 25, 298, 11.5, '#a8c8d4', 'left', 600);
  });
  const ach = ACHIEVEMENTS[G.selection];
  if (ach) {
    const done = G.profile.achievements.includes(G.selection);
    fitText(c, `${done ? 'EARNED' : 'LOCKED'} \u2014 ${ach.name}: ${ach.desc}`, 640, 592, 1040, 15.5,
      done ? '#7fd48a' : '#ffe8b4', 'center', 700);
  }
  text(c, `Page ${win.page + 1}/${win.pages} \u00b7 ${earned} of ${ACHIEVEMENTS.length} badges earned`, 640, 618, 14, '#bfe0ea', 'center', 600);
}

function drawCodex(c, G) {
  panel(c, 90, 82, 1100, 556, 0.96);
  const found = Object.keys(G.profile.codex).length;
  shadowText(c, `FISH CODEX \u2014 ${found}/${FISH.length} species logged`, 126, 122, 32, '#ffe8b4');
  const win = pageWindow(G.selection, FISH.length, 24); // 6 cols x 4 rows
  text(c, `Arrows browse all ${FISH.length} species \u00b7 ESC close \u00b7 legends hide in every water`,
    126, 154, 15, '#bfe0ea', 'left', 600);
  text(c, `${win.start + 1}\u2013${win.end} of ${FISH.length} \u00b7 page ${win.page + 1}/${win.pages}`,
    1154, 154, 14, '#bfe0ea', 'right', 700);
  FISH.slice(win.start, win.end).forEach((fish, k) => {
    const col = k % 6, row = Math.floor(k / 6);
    const x = 126 + col * 176, y = 202 + row * 102;
    const known = G.profile.codex[fish.id];
    const selected = G.selection === win.start + k;
    c.fillStyle = selected ? 'rgba(242,184,75,0.28)' : 'rgba(255,255,255,0.06)';
    rr(c, x, y - 42, 164, 92, 12); c.fill();
    if (selected) { c.strokeStyle = GOLD; c.lineWidth = 2.2; rr(c, x, y - 42, 164, 92, 12); c.stroke(); }
    if (known) drawFishShape(c, fish, x + 82, y - 12, 108, 0, 1);
    else drawFishShape(c, { ...fish, body: '#22343e', fin: '#18262e', pattern: 'plain', silhouette: true }, x + 82, y - 12, 108, 0, 1, 0.9);
    fitText(c, known ? fish.name : '???', x + 82, y + 26, 156, 14, known ? RARITY_COLORS[fish.rarity] : '#7d929e', 'center', 800);
    fitText(c, known ? `${(WATERS[fish.water] || WATERS[0]).name.split(' ')[0]} \u00b7 best ${known.best.toFixed(1)}kg x${known.count}` : (WATERS[fish.water] || WATERS[0]).name,
      x + 82, y + 42, 156, 11.5, '#bfe0ea', 'center', 600);
  });
  const fish = FISH[Math.min(G.selection, FISH.length - 1)];
  if (fish && G.profile.codex[fish.id]) fitText(c, `"${fish.note}" \u2014 ${fish.temperament}, ${RARITY_NAMES[fish.rarity]}, base ${fish.price} coins`, 640, 592, 1040, 15.5, '#ffe8b4', 'center', 700);
  else if (fish) fitText(c, `Undiscovered ${RARITY_NAMES[fish.rarity]} of ${(WATERS[fish.water] || WATERS[0]).name}. Match bait and depth, fish the golden hours.`, 640, 592, 1040, 15, '#bfe0ea', 'center', 600);
  text(c, `Page ${win.page + 1}/${win.pages} \u00b7 ${found} of ${FISH.length} species logged`, 640, 618, 14, '#bfe0ea', 'center', 600);
}

// Waters grid geometry, shared with input the same way TITLE_MODE_ROWS is:
// 4 columns (main.js arrow navigation assumes 4), rows derived from the table
// so 8 waters get tall cards and 12 waters still fit the panel with no overflow.
export function mapGrid() {
  const cols = 4, rows = Math.max(1, Math.ceil(WATERS.length / cols));
  const pitchY = Math.min(196, Math.floor((612 - 206) / rows));
  return { x: 166, y: 206, pitchX: 248, pitchY, cols, rows, cardW: 228, cardH: pitchY - 16 };
}
function drawMap(c, G) {
  panel(c, 130, 92, 1020, 536, 0.96);
  shadowText(c, 'CHOOSE YOUR WATER', 166, 132, 34, '#ffe8b4');
  fitText(c, `${WATERS.length} waters \u00b7 ${FISH.length} species \u2014 weather, hour, bait and depth all move the bite. ENTER travel \u00b7 ESC close`,
    166, 166, 948, 15.5, '#bfe0ea', 'left', 600);
  const grid = mapGrid();
  WATERS.forEach((water, i) => {
    const col = i % grid.cols, row = Math.floor(i / grid.cols);
    const x = grid.x + col * grid.pitchX, y = grid.y + row * grid.pitchY;
    const cardH = grid.cardH;
    const unlocked = G.unlockedWaters.includes(i);
    const selected = G.selection === i;
    const grad = c.createLinearGradient(0, y, 0, y + cardH);
    grad.addColorStop(0, water.sky[0]); grad.addColorStop(0.55, water.water[0]); grad.addColorStop(1, water.water[1]);
    c.fillStyle = grad; rr(c, x, y, grid.cardW, cardH, 14); c.fill();
    const inWater = FISH.filter(f => f.water === i);
    const sample = inWater.find(f => f.rarity === 3) || inWater[inWater.length - 1] || FISH[0];
    if (sample) drawFishShape(c, sample, x + 104, y + cardH * 0.60, Math.min(124, cardH * 0.84), -0.12, 1, unlocked ? 1 : 0.35);
    // dark scrims top and bottom: name/tag/count stay legible on any palette
    c.fillStyle = 'rgba(9,26,36,0.62)'; rr(c, x, y, grid.cardW, 58, 14); c.fill();
    c.fillRect(x, y + 40, grid.cardW, 18);
    c.fillStyle = 'rgba(9,26,36,0.55)'; rr(c, x, y + cardH - 30, grid.cardW, 30, 14); c.fill();
    c.fillRect(x, y + cardH - 30, grid.cardW, 14);
    c.fillStyle = water.sun; c.beginPath(); c.arc(x + 202, y + 28, 13, 0, 7); c.fill();
    if (selected) { c.strokeStyle = GOLD; c.lineWidth = 3.4; rr(c, x, y, grid.cardW, cardH, 14); c.stroke(); }
    fitText(c, water.name, x + 14, y + 21, 172, 16.5, unlocked ? '#ffe8b4' : '#b9ccd4', 'left', 800);
    fitText(c, unlocked ? water.tag : `Unlock at ${water.unlock} career coins`, x + 14, y + 43, 172, 12.5, '#d3edf5', 'left', 700);
    fitText(c, unlocked ? `${inWater.length} species \u00b7 tap to travel` : `LOCKED \u00b7 ${inWater.length} species`,
      x + 14, y + cardH - 15, 202, 13, unlocked ? '#8fe39b' : '#ffa894', 'left', 800);
  });
}

function drawQuests(c, G) {
  panel(c, 150, 92, 980, 536, 0.96);
  shadowText(c, `COMMISSIONS \u2014 ${G.profile.questsDone.length}/${COMMISSIONS.length} complete`, 186, 132, 32, '#ffe8b4');
  const win = pageWindow(G.selection, COMMISSIONS.length, 12); // 2 cols x 6 rows
  text(c, `The harbour board pays for range, patience and nerve. Arrows browse all ${COMMISSIONS.length} \u00b7 ESC close`,
    186, 164, 15, '#bfe0ea', 'left', 600);
  text(c, `${win.start + 1}\u2013${win.end} of ${COMMISSIONS.length}`, 1094, 164, 14, '#bfe0ea', 'right', 700);
  COMMISSIONS.slice(win.start, win.end).forEach((q, k) => {
    const col = k % 2, row = Math.floor(k / 2);
    const x = 186 + col * 472, y = 206 + row * 66;
    const done = G.profile.questsDone.includes(q.id);
    const selected = G.selection === win.start + k;
    const progress = Math.min(questProgress(G.profile, q), q.target);
    c.fillStyle = done ? 'rgba(127,212,138,0.16)' : 'rgba(255,255,255,0.06)';
    rr(c, x, y - 26, 452, 56, 10); c.fill();
    if (selected) { c.strokeStyle = GOLD; c.lineWidth = 2.2; rr(c, x, y - 26, 452, 56, 10); c.stroke(); }
    fitText(c, `${done ? 'DONE ' : ''}${q.name}`, x + 14, y - 10, 318, 16.5, done ? '#7fd48a' : PAPER, 'left', 800);
    fitText(c, q.desc, x + 14, y + 11, 318, 13, '#bfe0ea', 'left', 600);
    text(c, `${progress}/${q.target} \u00b7 ${q.reward}c`, x + 438, y, 15.5, GOLD, 'right', 800);
    c.fillStyle = 'rgba(255,255,255,0.16)'; rr(c, x + 14, y + 20, 424, 5, 3); c.fill();
    c.fillStyle = done ? '#7fd48a' : GOLD; rr(c, x + 14, y + 20, 424 * clamp(progress / q.target, 0, 1), 5, 3); c.fill();
  });
  text(c, `Page ${win.page + 1}/${win.pages} \u00b7 arrows browse \u00b7 ${G.profile.questsDone.length} of ${COMMISSIONS.length} complete`,
    640, 606, 14, '#bfe0ea', 'center', 600);
}

function drawCatchCard(c, G) {
  const entry = G.catchCard; if (!entry) return;
  const fish = FISH[entry.fishId];
  panel(c, 390, 150, 500, 380, 0.96);
  text(c, entry.isNew ? 'NEW SPECIES!' : 'CAUGHT!', 640, 192, 30, entry.isNew ? '#ffd94f' : '#7fd48a', 'center', 800);
  drawFishShape(c, fish, 640, 286, clamp(190 + entry.kg * 6, 200, 360), -0.08, 1);
  shadowText(c, fish.name, 640, 386, 34, RARITY_COLORS[fish.rarity], 'center');
  text(c, `${entry.kg.toFixed(1)} kg · ${entry.grade} · ${RARITY_NAMES[fish.rarity]} · ${fish.temperament}`, 640, 422, 18, PAPER, 'center', 700);
  fitText(c, `"${fish.note}"`, 640, 450, 460, 14.5, '#bfe0ea', 'center', 600);
  fitText(c, entry.bonus && entry.bonus > 1
    ? `Worth ${entry.coins} coins (${G.mode === 'storm' ? 'hazard pay' : G.mode === 'golden' ? 'golden rush' : 'depth bonus'} x${entry.bonus}) · ${G.mode === 'expedition' ? 'haul at risk' : 'day total'} ${G.dayCoins + entry.coins}`
    : `Worth ${entry.coins} coins · Day total ${G.dayCoins + entry.coins} coins (${G.dayCatch.length + 1}/${G.dayTarget} fish)`,
    640, 482, 464, 16.5, GOLD, 'center', 800);
  fitText(c, G.mode === 'expedition' ? 'K keep in the hold (at risk)    X release (codex credit)' : 'K / CLICK keep & count it    X release (codex credit, +karma)', 640, 510, 464, 15, PAPER, 'center', 700);
}

function drawDayEnd(c, G) {
  c.fillStyle = 'rgba(8,26,36,0.42)'; c.fillRect(0, 0, W, H);
  panel(c, 260, 78, 760, 564, 0.98);
  c.strokeStyle = 'rgba(255,217,79,0.65)'; c.lineWidth = 2.6; rr(c, 260, 78, 760, 564, 14); c.stroke();
  const expResult = G.mode === 'expedition' ? G.expeditionResult : null;
  const challenge = (G.mode === 'storm' || G.mode === 'golden' || G.mode === 'legend' || G.mode === 'night' || G.mode === 'zen')
    ? (G.modeResult && G.modeResult.mode === G.mode ? G.modeResult
      : { won: G.dayCatch.length >= G.dayTarget, caught: G.dayCatch.length, target: G.dayTarget, bonus: 0 })
    : null;
  const title = expResult ? (expResult.lost ? 'OXYGEN SPENT — HAUL LOST' :
      expResult.won ? 'EXPEDITION COMPLETE!' : 'SURFACED — HAUL BANKED') :
    G.seasonResult ? (G.seasonResult.won ? 'SEASON CHAMPION!' : 'SEASON OVER') :
    G.mode === 'tournament' ? (G.tourneyPlace === 1 ? 'TOURNAMENT WINNER!' : `TOURNAMENT — ${G.tourneyPlace}${['st','nd','rd'][G.tourneyPlace - 1] || 'th'} PLACE`) :
    G.mode === 'storm' ? (challenge.won ? 'STORM CHASE — WEATHERED IT!' : 'STORM CHASE — THE STORM WINS') :
    G.mode === 'golden' ? (challenge.won ? 'GOLDEN HOUR RUSH — BEAT THE LIGHT!' : 'GOLDEN HOUR RUSH — THE LIGHT WENT') :
    G.mode === 'legend' ? (challenge.won ? 'LEGEND HUNT — THE LEGEND IS YOURS!' : 'LEGEND HUNT — IT SLIPPED INTO DARK') :
    G.mode === 'night' ? (challenge.won ? 'NIGHT LEDGER — BALANCED BY MOONLIGHT!' : 'NIGHT LEDGER — THE NIGHT KEPT ITS SECRETS') :
    G.mode === 'zen' ? 'DAILY ZEN — BASKET FULL, MIND QUIET' :
    'DAY COMPLETE — THE LEDGER';
  fitText(c, title, 642, 128, 700, 45, 'rgba(0,0,0,0.6)', 'center', 800);
  fitText(c, title, 640, 126, 700, 45, '#ffe8b4', 'center', 800);
  text(c, `${WATERS[G.water].name} · ${modeById(G.mode).name} · Day ${G.profile.day}`, 640, 162, 16, '#bfe0ea', 'center', 700);
  const rows = G.dayCatch.slice(-6);
  c.strokeStyle = 'rgba(242,184,75,0.6)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(470, 180); c.lineTo(810, 180); c.stroke();
  rows.forEach((entry, i) => {
    const f = FISH[entry.fishId], y = 210 + i * 42;
    if (i % 2 === 0) { c.fillStyle = 'rgba(255,255,255,0.09)'; rr(c, 316, y - 19, 648, 38, 9); c.fill(); }
    drawFishShape(c, f, 390, y, 90, 0, 1);
    fitText(c, f.name, 452, y, 234, 19, PAPER, 'left', 800);
    text(c, `${entry.kg.toFixed(1)} kg`, 702, y, 17, '#d3edf5', 'left', 700);
    text(c, `${entry.coins} coins`, 936, y, 20, '#ffc95e', 'right', 800);
  });
  if (!rows.length) text(c, 'An empty basket. The fish tell stories about you now.', 640, 240, 17, '#bfe0ea', 'center', 600);
  const y = 470;
  c.strokeStyle = 'rgba(255,232,180,0.45)'; c.beginPath(); c.moveTo(340, y - 18); c.lineTo(940, y - 18); c.stroke();
  text(c, expResult
    ? `Deepest band ${expResult.deepestBand + 1}/${EXPEDITION_BANDS.length} · ${expResult.haulCount} fish in the hold · ${G.dayKg.toFixed(1)} kg`
    : `Caught ${G.dayCatch.length}/${G.dayTarget} fish · ${G.dayKg.toFixed(1)} kg`, 640, y + 6, 19, PAPER, 'center', 800);
  text(c, expResult
    ? (expResult.lost ? `${expResult.lostCoins} COINS LOST TO THE DEEP` : `HAUL BANKED: ${expResult.banked} COINS`)
    : `THE DAY WAS WORTH ${G.dayCoins} COINS`, 640, y + 42, 30, expResult && expResult.lost ? '#ff7a5e' : GOLD, 'center', 800);
  if (G.mode === 'tournament' && G.rivals) {
    const board = [...G.rivals.map(r => ({ name: r.name, score: r.score })), { name: 'YOU', score: G.tourneyScore }]
      .sort((a, b) => b.score - a.score);
    const youAt = board.findIndex(r => r.name === 'YOU');
    fitText(c, board.slice(0, 4).map((r, i) => `${i + 1}. ${r.name} ${Math.round(r.score)}`).join('   '),
      640, y + 68, 700, 14, '#bfe0ea', 'center', 700);
    fitText(c, board.slice(4, 7).map((r, i) => `${i + 5}. ${r.name} ${Math.round(r.score)}`).join('   ')
      + (youAt >= 7 ? `   \u2026   ${youAt + 1}. YOU ${Math.round(G.tourneyScore)}` : '')
      + `   \u00b7   ${board.length} anglers`,
      640, y + 90, 700, 14, '#bfe0ea', 'center', 700);
  } else if (expResult) {
    text(c, expResult.lost ? 'The codex keeps what you learned. The hold does not.'
      : expResult.won ? `Trench catch aboard, ${expResult.oxygenLeft} oxygen to spare. Every band knows your name.`
      : 'Banked safely — but the Trench legend is still down there.',
      640, y + 76, 15.5, '#bfe0ea', 'center', 700);
  } else if (challenge) {
    text(c, challenge.won
      ? `${challenge.caught}/${challenge.target} landed${challenge.bonus ? ` — win bonus +${challenge.bonus} coins banked` : ''}. ${G.mode === 'storm' ? 'The harbour bell rings for you.' : 'Every fish gilded, every coin counted.'}`
      : `${challenge.caught}/${challenge.target} landed — short of the mark. ${G.mode === 'storm' ? 'The storm keeps the rest.' : 'The light keeps the rest.'}`,
      640, y + 76, 15.5, challenge.won ? '#7fd48a' : '#ff9a8a', 'center', 700);
  } else if (G.seasonResult) {
    text(c, G.seasonResult.won ? '6,000 coins earned. Every water knows your name.' : `Season coins ${G.profile.stats.careerCoins}/6000 — the ledger stays open.`,
      640, y + 76, 15.5, '#bfe0ea', 'center', 700);
  } else {
    fitText(c, `Journal ${journalOf(G).done}/${journalOf(G).total} · Commissions ${G.profile.questsDone.length}/${COMMISSIONS.length} · Achievements ${G.profile.achievements.length}/${ACHIEVEMENTS.length} · Charms ${ownedCharmCounts(G).size}/${CHARMS.length} · Purse ${G.profile.coins} coins`,
      640, y + 76, 700, 15.5, '#bfe0ea', 'center', 700);
  }
  c.fillStyle = 'rgba(242,184,75,0.16)'; rr(c, 304, y + 88, 672, 54, 10); c.fill();
  c.strokeStyle = 'rgba(242,184,75,0.6)'; c.lineWidth = 1.6; rr(c, 304, y + 88, 672, 54, 10); c.stroke();
  fitText(c, depthLines()[0], 640, y + 104, 656, 19, '#ffd06e', 'center', 800);
  fitText(c, depthLines()[1], 640, y + 128, 656, 19, PAPER, 'center', 800);
  text(c, 'ENTER next day · S shop · M waters · ESC title', 640, 628, 16.5, '#ffe8b4', 'center', 800);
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
    `        ${WATERS.length} waters, finish ${COMMISSIONS.length} commissions, log all ${FISH.length} species, earn ${ACHIEVEMENTS.length} badges.`,
    `EXPEDITION — ${EXPEDITION_BANDS.length} depth bands, one 120-oxygen tank. Deeper pays up to x2.9`,
    '        but pressure tightens your safe tension. After each keep: D descend,',
    '        F fish on, U surface and bank the haul. Oxygen out = haul LOST.',
    'WIN — 6,000 coins in 12 days, win the Tournament, or surface from the',
    '        Expedition with an Abyssal Trench catch aboard.',
    'CHALLENGES — Storm Chase: storm weather all day, land 10 (hazard pay x1.2).',
    '        Golden Hour Rush: light held golden 4 minutes, land 6 at x1.5 prices.',
    'LOSE — night falls, the line snaps, rivals outscore you, oxygen runs dry.',
    `CHARMS — ${CHARMS.length} to collect: pick 1 of 3 when offered, stacks add up (T panel).`,
    EVENTS.length ? `EVENTS — ${EVENTS.length} day events banner the morning; fish the day you are given.`
      : 'EVENTS — a day event banners the morning; fish the day you are given.',
    'V achievements · T charms · P pause · R reel in · F fullscreen · ESC close.',
  ];
  lines.forEach((line, i) => fitText(c, line, 310, 164 + i * 19.6, 680, 15, i % 2 ? '#d8ecf2' : PAPER, 'left', 600));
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
  drawEventBanner(c, G);
  drawBottomBar(c, G);
  drawToasts(c, G);
  if (G.showDepthStrip && !G.panel) drawDepthStrip(c);
  if (G.phase === 'landed') drawCatchCard(c, G);
  if (G.panel === 'shop') drawShop(c, G);
  else if (G.panel === 'codex') drawCodex(c, G);
  else if (G.panel === 'map') drawMap(c, G);
  else if (G.panel === 'quests') drawQuests(c, G);
  else if (G.panel === 'achievements') drawAchievements(c, G);
  else if (G.panel === 'charms') drawCharms(c, G);
  else if (G.panel === 'help') drawHelp(c);
  else if (G.panel === 'pause') {
    c.fillStyle = 'rgba(8,26,36,0.55)'; c.fillRect(0, 0, W, H);
    panel(c, 440, 260, 400, 190, 0.96);
    shadowText(c, 'PAUSED', 640, 322, 40, '#ffe8b4', 'center');
    text(c, 'P / ESC resume · R restart day · Q title', 640, 378, 16, PAPER, 'center', 700);
  }
  if (G.phase === 'expeditionChoice') drawExpeditionChoice(c, G);
  if (G.phase === 'dayEnd') drawDayEnd(c, G);
  drawCharmChoice(c, G); // topmost: a pending pick always owns the frame
}
