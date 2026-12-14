// Screenshot scenes (?shot=cover|shop|deep|win). Each stages a real mid-game state through the
// same state the player reaches: a hooked fish, a counted day log, the shop, the settlement.
// Everything is picked from the data tables (legend of the water, bait matched to water+depth,
// codex/quest/badge counts scaled to the table sizes) so the scenes stay true at any content size.
import { FISH } from './data-fish.js';
import { ACHIEVEMENTS, BAITS, COMMISSIONS, EXPEDITION_BANDS, LINES, REELS, RODS, WATERS } from './data-world.js';
import * as WORLD from './data-world.js';
import { newExpedition, newFight, priceFor } from './engine.js';

const CHARMS = WORLD.CHARMS || [];
const EVENTS = WORLD.EVENTS || [];

const inWater = w => FISH.filter(f => f.water === w);
const legendOf = w => inWater(w).find(f => f.rarity === 4) || inWater(w).at(-1) || FISH.at(-1);
const baitFor = (w, depth) => BAITS.find(b => b.water === w && b.depth === depth)
  || BAITS.find(b => b.water === w) || BAITS[0];
// A believable spread of a water's fish (common -> epic), sized off each species' weight.
function spread(w, count, factors) {
  const pool = inWater(w).filter(f => f.rarity < 4).sort((a, b) => a.rarity - b.rarity || a.price - b.price);
  const picks = [];
  for (let i = 0; i < count && pool.length; i++) {
    const fish = pool[Math.min(pool.length - 1, Math.floor((i + 0.5) / count * pool.length))];
    if (!picks.some(p => p[0] === fish)) picks.push([fish, +(fish.weight * factors[i % factors.length]).toFixed(1)]);
  }
  return picks;
}

// Stage the ambient school in a readable spread (same spawned fish, composed
// positions) so cover/deep frames never hide them behind panels or each other.
function arrangeShadows(G) {
  const spots = [[392, 412, 1], [540, 462, -1], [716, 418, 1], [866, 466, -1],
    [448, 500, -1], [806, 502, 1], [286, 462, 1], [628, 486, -1], [928, 410, -1]];
  (G.shadows || []).forEach((sh, i) => {
    const [x, y, dir] = spots[i % spots.length];
    sh.x = x; sh.y = y; sh.dir = dir; sh.len = 62;
  });
}

function seedDay(G, entries) {
  G.dayCatch = entries.map(([fish, kg]) => ({
    fishId: fish.id, kg, coins: priceFor(fish, kg, 4), grade: 'Fine',
  }));
  G.dayKg = G.dayCatch.reduce((s, e) => s + e.kg, 0);
  G.dayCoins = G.dayCatch.reduce((s, e) => s + e.coins, 0);
  for (const e of G.dayCatch) {
    G.profile.codex[e.fishId] = { count: 2, best: e.kg };
  }
}

export function stageShot(G, name) {
  const gearTier = Math.min(9, RODS.length - 1, REELS.length - 1, LINES.length - 1);
  G.profile.coins = 3260;
  G.profile.day = 6;
  G.profile.stats.careerCoins = 3420;
  G.profile.gear = { rod: gearTier, reel: gearTier, line: gearTier };
  G.profile.ownedGear = ['rod', 'reel', 'line'].flatMap(kind =>
    Array.from({ length: gearTier + 1 }, (_, i) => kind + i));
  G.profile.bait = baitFor(0, 3).id;
  G.profile.baitStock = {};
  for (let i = 0; i < BAITS.length; i += Math.max(1, Math.floor(BAITS.length / 8))) {
    G.profile.baitStock[BAITS[i].id] = 4 + (i % 9);
  }
  G.profile.baitStock[G.profile.bait] = 7;
  G.profile.questsDone = COMMISSIONS.slice(0, Math.round(COMMISSIONS.length / 3)).map(q => q.id);
  G.profile.achievements = Array.from(
    { length: Math.round(ACHIEVEMENTS.length * 0.53) }, (_, i) => i);
  G.unlockedWaters = WATERS.map((_, i) => i).slice(0, Math.max(1, WATERS.length - 2));
  G.mode = 'career'; G.dayTarget = 12; G.panel = null; G.message = ''; G.toasts = [];
  G.showDepthStrip = false; G.depth = 3; G.leap = 0;
  // charms owned (~29% of kinds, some stacked) + today's event, same shapes the engine sets
  G.profile.charms = []; // engine shape: array of owned charm ids, repeats = stacks
  const charmKinds = Math.max(1, Math.round(CHARMS.length * 0.29));
  for (let i = 0; i < charmKinds; i++) {
    const ch = CHARMS[Math.floor(i * Math.max(1, CHARMS.length) / charmKinds)] || { id: i * 3 };
    for (let k = 0; k < 1 + (i % 3); k++) G.profile.charms.push(ch.id);
  }
  G.pendingCharmChoice = null;
  G.todayEvent = EVENTS.length ? EVENTS[Math.min(5, EVENTS.length - 1)]
    : { name: 'Glass Tide', desc: 'Calm water, keen fish: bites come quicker today.' };
  G.journalProgress = null; // render derives it from the seeded codex

  if (name === 'shop') {
    G.water = 4; G.hour = 10.4; G.weather = 'Calm'; G.phase = 'aim';
    G.profile.bait = baitFor(4, 2).id;
    G.profile.baitStock[G.profile.bait] = 9;
    seedDay(G, spread(4, 5, [0.9, 1.1, 0.8, 1.3, 1.0]));
    // a deep codex behind the counter: ~62% of all species logged
    const logged = Math.round(FISH.length * 0.62);
    for (let id = 0; id < logged; id++) G.profile.codex[FISH[id].id] = { count: 2, best: 1.5 };
    G.profile.bestDay = 812;
    G.panel = 'shop'; G.shopTab = 0; G.selection = 4;
    G.spawnShadows();
    return;
  }
  if (name === 'deep') {
    // Deep Expedition at the Trench floor: oxygen low, haul at risk, legend on the line.
    const trench = WATERS.length - 1, floor = EXPEDITION_BANDS.length - 1;
    G.mode = 'expedition'; G.water = trench; G.hour = 21; G.weather = 'Calm'; G.phase = 'fight';
    G.unlockedWaters = WATERS.map((_, i) => i);
    G.profile.bait = baitFor(trench, 3).id;
    G.profile.baitStock[G.profile.bait] = 9;
    const loggedDeep = Math.round(FISH.length * 0.62);
    for (let id = 0; id < loggedDeep; id++) G.profile.codex[FISH[id].id] = { count: 2, best: 1.5 };
    seedDay(G, spread(trench, 8, [0.8, 1.0, 1.2, 0.9, 1.35, 0.75, 1.1, 1.0]));
    G.expedition = newExpedition();
    Object.assign(G.expedition, {
      band: floor, oxygen: 34, state: 'diving', haulCoins: G.dayCoins, haulKg: G.dayKg,
      haulCount: G.dayCatch.length, deepestBand: floor, casts: 11, landed: 8, trenchCatch: true,
    });
    const fish = legendOf(trench);
    G.fight = newFight(fish, +(fish.weight * 0.92).toFixed(1), G.profile.gear, { pressure: 7 });
    G.fight.tension = 66; G.fight.distance = 31; G.fight.golden = 6.4; G.fight.counters = 5;
    G.fight.tell = 1;
    G.hookPos = { x: 640, y: 330 }; G.lurePos = G.hookPos; G.leap = 0.5;
    G.showDepthStrip = true;
    G.spawnShadows(); arrangeShadows(G);
    return;
  }
  if (name === 'win') {
    G.water = 3; G.hour = 19.6; G.weather = 'Golden Hour'; G.phase = 'dayEnd';
    G.profile.day = 12; G.profile.stats.careerCoins = 6240; G.profile.coins = 2310;
    seedDay(G, spread(3, 6, [1.0, 1.3, 0.9, 0.8, 1.15, 1.0]));
    const logged = Math.round(FISH.length * 0.71); // ~71% journal
    for (let id = 0; id < logged; id++) G.profile.codex[FISH[id].id] = { count: 3, best: 2.1 };
    G.seasonResult = { won: true };
    G.spawnShadows();
    return;
  }
  if (name === 'achievements') { // QA scene, not in the dossier four
    G.water = 0; G.hour = 10; G.weather = 'Calm'; G.phase = 'aim';
    seedDay(G, spread(0, 2, [1.1, 1.2]));
    G.panel = 'achievements'; G.selection = Math.max(0, ACHIEVEMENTS.length - 5);
    G.spawnShadows();
    return;
  }
  if (name === 'choice') { // QA scene: the expedition gamble panel
    G.mode = 'expedition'; G.water = 4; G.hour = 13; G.weather = 'Calm';
    G.phase = 'expeditionChoice';
    seedDay(G, spread(4, 4, [0.9, 1.0, 1.3, 1.0]));
    G.expedition = newExpedition();
    Object.assign(G.expedition, {
      band: 4, oxygen: 58, state: 'choice', haulCoins: G.dayCoins, haulKg: G.dayKg,
      haulCount: G.dayCatch.length, deepestBand: 4, casts: 6, landed: 4,
    });
    G.spawnShadows();
    return;
  }
  if (name === 'charms') { // QA scene: charms panel with a pending 1-of-3 pick over it
    G.water = 0; G.hour = 10; G.weather = 'Calm'; G.phase = 'aim';
    seedDay(G, spread(0, 3, [1.1, 1.2, 1.0]));
    const loggedCharms = Math.round(FISH.length * 0.62);
    for (let id = 0; id < loggedCharms; id++) G.profile.codex[FISH[id].id] = { count: 2, best: 1.5 };
    G.panel = 'charms'; G.selection = 7;
    const pick = i => (CHARMS[i] || { id: i }).id;
    G.pendingCharmChoice = [pick(2), pick(Math.floor(CHARMS.length / 2)), pick(CHARMS.length - 7)]; // spread across the table
    G.spawnShadows();
    return;
  }
  // cover: golden hour on the pond, the water's legend on the line, seven counted in the
  // Day Log with the day's journal value, depth strip across the foot of the frame.
  G.water = 0; G.hour = 18.25; G.weather = 'Golden Hour'; G.phase = 'fight';
  seedDay(G, spread(0, 7, [1.3, 1.2, 1.4, 1.25, 1.1, 1.35, 1.45]));
  // a deep journal behind the Day Log: ~62% logged, charms in the footer
  const loggedCover = Math.round(FISH.length * 0.62);
  for (let id = 0; id < loggedCover; id++) G.profile.codex[FISH[id].id] = { count: 2, best: 1.5 };
  const fish = legendOf(0);
  G.fight = newFight(fish, +(fish.weight * 1.12).toFixed(1), G.profile.gear);
  G.fight.tension = 61; G.fight.distance = 18; G.fight.golden = 5.2; G.fight.counters = 4;
  G.hookPos = { x: 664, y: 330 }; G.lurePos = G.hookPos; G.leap = 0.5;
  G.message = '';
  G.showDepthStrip = true;
  G.spawnShadows(); arrangeShadows(G);
}
