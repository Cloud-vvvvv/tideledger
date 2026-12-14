// Pure rules for Tideledger: seeded chance, bite odds, the tension fight, prices, commissions.
// No DOM here, so test.mjs can hammer every rule headlessly.
import { FISH, fishInWater } from './data-fish.js';
import * as DF from './data-fish.js';
import { BAITS, COMMISSIONS, EXPEDITION_BANDS, LINES, REELS, RODS, WATERS, WEATHERS, phaseForHour } from './data-world.js';
import * as DW from './data-world.js';

// Charm / daily-event / fish-trait catalogues (data layer). Namespace + fallbacks so a
// missing or slightly renamed export degrades to "feature empty", never a crash.
export const CHARMS = DW.CHARMS || DW.CHARM || [];
export const EVENTS = DW.EVENTS || DW.WATER_EVENTS || DW.DAILY_EVENTS || [];
export const TRAITS = DF.TRAITS || DF.FISH_TRAITS || [];
export const CHARM_KINDS = ['bite', 'rarity', 'price', 'tension', 'stamina', 'luck', 'xp', 'golden', 'depth', 'legend'];
export function traitFor(fish) {
  if (!fish || fish.trait == null) return null;
  if (typeof fish.trait === 'object') return fish.trait;
  if (typeof fish.trait === 'number') return TRAITS[fish.trait] || null;
  return TRAITS.find(t => t.name === fish.trait) || null;
}
// Charm mag may be a fraction (0.1), a multiplier (1.1) or percent points (10): all -> +fraction.
function magFrac(mag) {
  const m = Number(mag) || 0;
  if (m <= 0) return 0;
  if (m < 1) return m;
  if (m < 2) return m - 1;
  return Math.min(1, m / 100);
}
export function ensureProfile(profile) {
  if (!Array.isArray(profile.charms)) profile.charms = [];
  if (!profile.journal || typeof profile.journal !== 'object') profile.journal = {};
  if (!profile.journalPaid || typeof profile.journalPaid !== 'object') profile.journalPaid = {};
  if (!profile.charmMilestones) profile.charmMilestones = { catch: 0, commission: 0, legend: 0 };
  if (!('pendingCharmChoice' in profile)) profile.pendingCharmChoice = null;
  profile.charmQueue = profile.charmQueue || 0;
  profile.stats = profile.stats || {};
  if (profile.stats.xp == null) profile.stats.xp = 0;
  // round-7: engine-maintained day session + cross-season career total
  if (!profile.stats.session || typeof profile.stats.session !== 'object') profile.stats.session = { count: 0, kg: 0 };
  if (profile.stats.careerCoinsLifetime == null) profile.stats.careerCoinsLifetime = profile.stats.careerCoins || 0;
  return profile;
}
// Aggregate owned charms into multipliers per kind (1 = no effect), each capped at x2.5.
export function applyCharmEffects(profile) {
  const mods = Object.fromEntries(CHARM_KINDS.map(k => [k, 1]));
  if (!profile) return mods;
  ensureProfile(profile);
  const sums = Object.fromEntries(CHARM_KINDS.map(k => [k, 0]));
  for (const id of profile.charms) {
    const charm = CHARMS.find(c => c.id === id) || CHARMS[id];
    if (charm && sums[charm.kind] != null) sums[charm.kind] += magFrac(charm.mag);
  }
  for (const k of CHARM_KINDS) mods[k] = 1 + Math.min(1.5, sums[k]);
  return mods;
}
function normMods(mods, profile) {
  if (mods && Array.isArray(mods.charms)) return applyCharmEffects(mods);
  if (mods && CHARM_KINDS.some(k => mods[k] != null)) {
    return Object.fromEntries(CHARM_KINDS.map(k => [k, mods[k] > 0 ? mods[k] : 1]));
  }
  return profile ? applyCharmEffects(profile) : Object.fromEntries(CHARM_KINDS.map(k => [k, 1]));
}
const evMul = (event, key) => (event && event[key] > 0 ? event[key] : 1);
// Daily water event: seeded by day key, same all day, different tomorrow.
export function eventForDay(dayKey) {
  if (!EVENTS.length) return { id: -1, name: 'Calm Water', desc: 'Nothing unusual stirs today.', biteMul: 1, tensionMul: 1, priceMul: 1 };
  const e = EVENTS[seedFromText(`tideledger-event-${dayKey}`) % EVENTS.length];
  return { ...e, biteMul: evMul(e, 'biteMul'), tensionMul: evMul(e, 'tensionMul'), priceMul: evMul(e, 'priceMul') };
}
export const dailyEvent = eventForDay;

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function rng() {
    s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}
export function seedFromText(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;

// Per-water mechanical rule (data-world.js WATERS[].rule). Neutral fallback keeps
// old data / unknown waters safe. Accepts a water id, a water object, or a fish.
const NEUTRAL_RULE = { name: 'Open Water', bite: 1, price: 1, rarity: 1, legend: 1, clarity: 1,
  current: 0, snag: 0, surge: 1, staminaDrain: 1, tension: 1, safeDelta: 0, window: 1, shadows: 9,
  // round-6 waters: depthFocus (cenote exact-depth bite), weed (sargasso
  // line drag), fray (vent heat frays line), rarityPrice (ninth-sea premium)
  depthFocus: 0, weed: 0, fray: 1, rarityPrice: 0 };
export function waterRule(waterOrFish) {
  const id = typeof waterOrFish === 'number' ? waterOrFish
    : waterOrFish && typeof waterOrFish.water === 'number' ? waterOrFish.water
    : waterOrFish && typeof waterOrFish.id === 'number' ? waterOrFish.id : 0;
  return { ...NEUTRAL_RULE, ...((WATERS[id] && WATERS[id].rule) || {}) };
}
// Estuary tide: bite floods at dawn/dusk, dies midday. 1 for non-tide waters.
export function tideMul(rule, hour) {
  if (!rule || !rule.tide) return 1;
  if (hour < 9 || hour >= 16.5) return 1.4;
  if (hour >= 11 && hour < 14.5) return 0.75;
  return 1;
}

export function biteRate({ weather, hour, bait, fish, depth, mods, event, profile }) {
  const w = WEATHERS.find(x => x.name === weather) || WEATHERS[0];
  const phase = phaseForHour(hour);
  const m = normMods(mods, profile);
  const rule = waterRule(fish);
  // depth charms + water clarity soften the depth-mismatch penalty (Coral clearwater
  // nearly halves it, Trench darkness deepens it); legend charms stir legends up
  // cenote depthFocus: blind fish hunt one exact band by echo, so the right
  // depth bites far harder and every band off it falls away fast
  const depthOff = Math.abs(fish.depth - depth);
  const focusMul = rule.depthFocus
    ? (depthOff === 0 ? 1 + rule.depthFocus : 1 / (1 + rule.depthFocus * depthOff)) : 1;
  const depthMatch = Math.max(0.08, 1 - depthOff * 0.28 / (m.depth * rule.clarity))
    * (1 + (m.depth - 1) * fish.depth / 3) * focusMul; // depth charms: deep-band bite
  const baitMatch = bait.water === fish.water ? 1.35 : 0.75;
  const rarityDrag = 1 - fish.rarity * 0.13;
  const legendLift = fish.rarity >= 4 ? Math.sqrt(m.legend) : 1;
  return clamp(0.16 * w.bite * phase.bite * depthMatch * baitMatch * bait.lure * rarityDrag
    * m.bite * evMul(event, 'biteMul') * legendLift * rule.bite * tideMul(rule, hour), 0.005, 0.95);
}

export function pickFish(rng, waterId, bait, depth, hour, weather, opts = {}) {
  const pool = fishInWater(waterId);
  const m = normMods(opts.mods, opts.profile);
  const rule = waterRule(waterId);
  // Legend Hunt window: opts.legendBoost multiplies legend (sqrt for epics) weights,
  // stacking with the water's own legend stir (Trench x2.4) and tide windows.
  const nightLift = hour >= 19 || hour < 5;
  const legendBoost = Math.max(1, opts.legendBoost || 1) * rule.legend
    * (rule.tide && (hour < 9 || hour >= 16.5) ? 1.6 : 1);
  let total = 0;
  const weights = pool.map(f => {
    const rarityW = [46, 26, 13, 5, 1.4][f.rarity] * (1 + bait.rarityBoost * f.rarity * 0.4)
      * (1 + (m.rarity - 1) * f.rarity * 0.5)              // rarity charms tilt the pool upward
      * (1 + (rule.rarity - 1) * f.rarity * 0.5)           // richer waters tilt rarer
      * (1 + (m.luck - 1) * (0.4 + f.rarity * 0.3))         // luck helps everything, rares most
      * (f.rarity >= 4 ? m.legend * legendBoost : f.rarity === 3 ? Math.sqrt(m.legend * legendBoost) : 1)
      // mode identity through the clock/weather main.js pins: Night Ledger
      // hours stir epics and legends, Golden Hour light lifts rares and up
      * (nightLift && f.rarity >= 4 ? 1.8 : nightLift && f.rarity === 3 ? 1.5 : 1)
      * (weather === 'Golden Hour' && f.rarity >= 2 ? 1.3 : 1);
    const w = rarityW * biteRate({ weather, hour, bait, fish: f, depth, mods: m, event: opts.event });
    total += w; return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) return pool[i]; }
  return pool[pool.length - 1];
}

export function rollWeight(rng, fish, mods, profile) {
  const m = normMods(mods, profile);
  const spread = 0.55 + rng() * 0.9 + (m.luck - 1) * 0.25
    + (rng() < 0.10 * m.luck ? rng() * 1.0 : 0); // jackpot rolls make 85-95 kg capstones reachable
  return Math.max(0.05, Math.round(fish.weight * spread * 10) / 10);
}
// main.js prices a landed fish, then records the catch via recordWeatherStat:
// stash the kg here so the engine day-session log (below) can total the day.
let lastLandedKg = 0;
export function priceFor(fish, kg, goldenSeconds, mods, event, profile) {
  lastLandedKg = kg || 0;
  const m = normMods(mods, profile);
  const trait = traitFor(fish);
  const sizeBonus = kg / Math.max(0.1, fish.weight);
  const craft = 1 + Math.min(0.5 * m.golden, goldenSeconds * 0.03 * m.golden);
  // water price premium: pond fish run cheap, Trench/Glacier/Storm catches pay +20-30%;
  // the Ninth Sea adds a rarity premium on top (rarityPrice per rarity tier)
  const rule = waterRule(fish);
  return Math.max(1, Math.round(fish.price * (0.6 + sizeBonus * 0.55) * craft
    * m.price * rule.price * (1 + rule.rarityPrice * fish.rarity)
    * evMul(event || (mods && mods.event), 'priceMul') * (trait && trait.priceMul > 0 ? trait.priceMul : 1)));
}
export function xpForCatch(fish, mods, profile) {
  return Math.round((10 + (fish ? fish.rarity : 0) * 12) * normMods(mods, profile).xp);
}
export function gradeFor(fish, kg) {
  const ratio = kg / Math.max(0.1, fish.weight);
  if (ratio >= 1.55) return 'Trophy';
  if (ratio >= 1.2) return 'Fine';
  if (ratio >= 0.85) return 'Fair';
  return 'Small';
}

// Weather tension, wired into the fight: storm-family weather (tension 1.14-1.30 in
// the table) makes surges hotter; calm/mist/frost weather (0.90-0.98) softens them.
// Damped to 15% of the table swing and applied to surges only, so the weather
// flavours the fight without overriding tackle, charms or the water rule (any
// stronger and the heaviest legend snapped 20/20 in a storm even on top tackle).
export function weatherTensionMul(weatherName) {
  const w = WEATHERS.find(x => x.name === weatherName);
  if (!w || !(w.tension > 0)) return 1;
  return 1 + (w.tension - 1) * 0.15;
}

// The fight: tension 0..100. Golden band 42..72 builds the Ledger multiplier and drains the
// fish fastest. Above the line's safe limit the line frays; below 14 the hook works loose.
// Fish telegraph surges (tell -1 left / +1 right); leaning the other way counters them.
// opts.zen = Daily Zen's Stillwater Breath: a wider golden band, gentler tension and a
// kinder safe limit — the mode's own fight identity, not just a missing clock.
export function newFight(fish, kg, gear, opts = {}) {
  const m = normMods(opts.mods, opts.profile);
  const trait = traitFor(fish);
  const rule = waterRule(opts.water != null ? opts.water : fish);
  const fightMul = trait && trait.fightMul > 0 ? trait.fightMul : 1;
  // trait fightMul scales the fish's stamina; stamina charms drain it faster (smaller pool)
  const stamina = fish.stamina * (0.7 + kg / Math.max(1, fish.weight) * 0.5) * fightMul / m.stamina;
  return {
    fish, kg, distance: Math.min(95, 34 + kg * 1.15), tension: 48,
    stamina, maxStamina: stamina, fray: 0, slack: 0, golden: 0, counters: 0, tell: 0, tellTimer: 1.6,
    surge: 0, surgeDir: 0, phase: rngPhase(fish), trait, fightMul, mods: m,
    eventTensionMul: evMul(opts.event, 'tensionMul'),
    weatherTensionMul: weatherTensionMul(opts.weather),
    zen: !!opts.zen,
    // tension charms widen the golden band; golden charms widen it too and build faster;
    // Stillwater Breath widens it further in Daily Zen
    goldenLo: clamp(42 - ((m.golden - 1) + (m.tension - 1)) * 12 - (opts.zen ? 7 : 0), 24, 42),
    goldenHi: clamp(72 + ((m.golden - 1) + (m.tension - 1)) * 12 + (opts.zen ? 7 : 0), 72, 92),
    // expedition pressure + water rule squeeze the safe tension limit (Storm Coast
    // surf, Trench pressure); tension charms raise it, a tense daily event lowers
    // it, Stillwater Breath raises it. Weather heats the pull only, never the
    // limit: squeezing both snapped the heaviest legend 20/20 in any storm.
    safeLimit: clamp((58 + 38 * Math.tanh((LINES[gear.line].strength - 40) / 260)
      - Math.max(0, (opts.pressure || 1) - 1) * 2
      + (m.tension - 1) * 30 + rule.safeDelta + (opts.zen ? 4 : 0))
      / Math.sqrt(evMul(opts.event, 'tensionMul')), 52, 96),
    // water fight identity: river current, reservoir snags, surf/cold surge scaling;
    // Stillwater Breath softens every pull in Daily Zen
    waterRule: rule, current: rule.current, snag: rule.snag, surgeMul: rule.surge,
    staminaDrain: rule.staminaDrain, waterTensionMul: rule.tension * (opts.zen ? 0.82 : 1),
    frayMul: rule.fray, weed: rule.weed,
    drag: REELS[gear.reel].drag, power: RODS[gear.rod].power, lineStrength: LINES[gear.line].strength, time: 0, done: null,
    // soft-capped pull: a 65 kg legend is brutal but landable on top tackle,
    // not a guaranteed snap (raw strength would pin tension past any line)
    effStrength: 175 * Math.tanh(fish.strength / 175),
  };
}
function rngPhase(fish) { return (fish.id * 0.618) % 6.28; }

export function stepFight(f, dt, input, rng) {
  if (f.done) return f;
  f.time += dt;
  // a tiring fish pulls weaker and surges softer; a spent fish wallows and comes to hand
  const staminaFrac = clamp(f.stamina / Math.max(1, f.maxStamina), 0, 1);
  const vigour = 0.45 + 0.55 * staminaFrac;
  const fishPull = (f.effStrength ?? f.fish.strength) * Math.sqrt(f.fightMul || 1) * 0.22 * vigour * (0.55 + 0.45 * Math.sin(f.time * 1.7 + f.phase));
  f.tellTimer -= dt;
  if (f.tellTimer <= 0 && f.surge <= 0) {
    f.tell = rng() < 0.5 ? -1 : 1;
    f.tellTimer = 0.85; f.surge = -0.85; // negative surge = telegraph window
  }
  if (f.surge < 0) {
    f.surge += dt;
    if (f.surge >= 0) {
      f.surgeDir = f.tell; f.surge = 0.7 + f.fish.rarity * 0.12;
      if (input.lean === -f.tell && f.tell !== 0) { f.counters++; f.stamina -= 7 * ((f.mods && f.mods.stamina) || 1); f.tension -= 9; }
      f.tell = 0;
    }
  }
  let surgePull = 0;
  if (f.surge > 0) {
    f.surge -= dt;
    // surf supercharges surges (Storm Coast x1.3), cold water softens them (Glacier x0.85)
    surgePull = (f.effStrength ?? f.fish.strength) * Math.sqrt(f.fightMul || 1) * 0.48 * vigour
      * (f.surgeDir === input.lean ? 1.25 : 0.8) * (f.surgeMul || 1);
  }
  const reelPull = input.reel ? 25 + 9 * Math.sqrt(f.drag) : -13; // better drags gain line without spiking tension as hard
  const giveLine = input.give ? -30 : 0;
  // weather rides the surges only: scaling the base pull too snapped the
  // heaviest legend 20/20 in any storm, even on top tackle
  f.tension = clamp(f.tension + ((fishPull + surgePull * (f.weatherTensionMul || 1)) * (f.waterTensionMul || 1) + reelPull + giveLine - 10) * dt, 0, 112);
  const golden = f.tension >= (f.goldenLo ?? 42) && f.tension <= (f.goldenHi ?? 72);
  if (golden) { f.golden += dt; f.stamina -= dt * (7 + f.power * 3) * ((f.mods && f.mods.golden) || 1) * (f.staminaDrain || 1); }
  else if (f.tension > (f.goldenHi ?? 72)) f.stamina -= dt * 3.2 * (f.staminaDrain || 1);
  if (input.reel && f.tension > 22) {
    // river/estuary current fights every metre gained; sargasso weed drags
    // on the line the whole way in (but never hands line back like current)
    f.distance -= dt * (2.7 * Math.sqrt(f.power * f.drag)) * (f.stamina <= 0 ? 2.0 : 1.35 - staminaFrac * 0.35)
      / (1 + (f.current || 0) * 0.5) / (1 + (f.weed || 0));
    f.stamina -= dt * 2.4;
  } else if (!input.reel) {
    // a spent fish cannot take line back; it wallows toward the net.
    // Otherwise the current hands line back downstream while you ease off.
    f.distance += f.stamina <= 0 ? -dt * 1.6 : dt * ((f.surge > 0 ? 2.3 : 0.55) * vigour + (f.current || 0));
  }
  if (f.time > 60) f.stamina -= dt * 6; // no fight stalemates forever
  f.stamina = Math.max(0, f.stamina);
  f.distance = clamp(f.distance, 0, 120);
  if (f.tension > f.safeLimit) f.fray += dt * (f.tension - f.safeLimit) * 0.34
    * Math.sqrt(120 / (120 + (f.lineStrength || 46))) // heavy lines fray slower
    * (f.frayMul || 1) // vent-field heat cooks the line: fray runs faster
    * (f.eventTensionMul || 1) / ((f.mods && f.mods.tension) || 1);
  else f.fray = Math.max(0, f.fray - dt * 2);
  // snag timber (Reservoir, mangrove roots): horsing a fish above the golden band
  // drags the line over drowned wood and frays it even under the safe limit
  if (f.snag && f.tension > (f.goldenHi ?? 72) + 10) f.fray += dt * f.snag * 0.55;
  if (f.tension < 14) f.slack += dt; else f.slack = Math.max(0, f.slack - dt * 2.5);
  if (f.fray >= 8) f.done = 'snapped';
  else if (f.slack >= 2.6) f.done = 'escaped';
  else if (f.distance <= 1.2) f.done = 'landed';
  else if (f.distance >= 119) f.done = 'spooled';
  return f;
}

export function simulateFight(fish, kg, gear, policy, seed) {
  const rng = makeRng(seed);
  const f = newFight(fish, kg, gear);
  for (let t = 0; t < 180; t += 1 / 30) {
    stepFight(f, 1 / 30, policy(f, t), rng);
    if (f.done) break;
  }
  return f;
}
// A sensible angler: reel in the golden band, ease off near the limit, lean against tells.
export function smartPolicy(f) {
  return {
    reel: f.tension < f.safeLimit - 12 && f.tension > 18,
    give: f.tension > f.safeLimit - 4,
    lean: f.tell !== 0 ? -f.tell : 0,
  };
}
export function mashPolicy() { return { reel: true, give: false, lean: 0 }; }
export function idlePolicy() { return { reel: false, give: false, lean: 0 }; }

export function freshProfile() {
  return {
    coins: 60, day: 1, mode: 'career', water: 0,
    gear: { rod: 0, reel: 0, line: 0 }, ownedGear: ['rod0', 'reel0', 'line0'],
    bait: 1, baitStock: { 0: 6, 1: 8, 2: 4 }, baitsUsed: [],
    codex: {}, log: [], stats: { caught: 0, released: 0, sold: 0, soldCoins: 0, perfect: 0,
      golden: 0, counters: 0, streak: 0, bestStreak: 0, dawn: 0, dusk: 0, rain: 0, storm: 0,
      deep: 0, surface: 0, waters: [], careerCoins: 0, tournamentsWon: 0, podiums: 0, abyss: 0, big: 0,
      casts: 0, zenCaught: 0, expeditionWins: 0, expeditionBestHaul: 0, expeditionLost: 0, xp: 0, snow: 0, calm: 0, lifetimeCoins: 0 },
    questsDone: [], achievements: [], bestDay: 0, seasonWon: false,
    charms: [], pendingCharmChoice: null, charmQueue: 0,
    charmMilestones: { catch: 0, commission: 0, legend: 0 }, journal: {}, journalPaid: {},
  };
}

function codexFish(profile) {
  return Object.keys(profile.codex).map(id => FISH[id]).filter(Boolean);
}
export function questProgress(profile, quest) {
  const s = profile.stats;
  switch (quest.kind) {
    // day-best kinds: archived log + today's live session + main.js bestDay.
    // (main.js never wrote profile.log, so these 50 commissions sat at 0;
    // the engine now maintains the session and archives it in checkQuests.)
    case 'catch': return Math.max(0, ...profile.log.map(d => d.count), (s.session && s.session.count) || 0);
    case 'weight': return Math.max(0, ...profile.log.map(d => d.kg), (s.session && s.session.kg) || 0);
    case 'coins': return Math.max(0, ...profile.log.map(d => d.coins), profile.bestDay || 0);
    case 'rarity': return Math.max(0, ...Object.keys(profile.codex).map(id => FISH[id].rarity), 0);
    case 'species': return Object.keys(profile.codex).length;
    case 'release': return s.released;
    case 'releaseBig': return s.releaseBig || 0;
    case 'perfect': return s.perfect;
    case 'golden': return Math.floor(s.golden);
    case 'counter': return s.counters;
    case 'streak': return s.bestStreak;
    case 'dawn': return s.dawn; case 'dusk': return s.dusk;
    case 'rain': return s.rain; case 'storm': return s.storm;
    case 'deep': return s.deep; case 'surface': return s.surface;
    case 'gear': return profile.ownedGear.length;
    case 'baits': return profile.baitsUsed.length;
    case 'waters': return s.waters.length;
    case 'tournament': return s.tournamentsWon;
    case 'podium': return s.podiums;
    case 'abyss': return Math.max(s.abyss || 0,
      (s.waters || []).some(w => w >= 7) ? 1 : 0,
      (s.expeditionWins || 0) > 0 ? 1 : 0,
      codexFish(profile).some(f => f.water >= 7) ? 1 : 0);
    case 'careerCoins': return Math.max(s.careerCoins || 0, s.careerCoinsLifetime || 0); // across seasons
    case 'big': return s.big;
    case 'combo': return s.combo || 0;
    case 'patient': return s.patient || 0;
    case 'sell': return s.sold;
    case 'sellCoins': return s.soldCoins;
    case 'quests': return profile.questsDone.length;
    case 'charms': return (profile.charms || []).length;
    case 'journal': return Math.max(0, ...journalProgress(profile).map(j => j.pct));
    case 'xp': return s.xp || 0;
    case 'snow': return s.snow || 0;
    // round-6 kinds, all read from stats/codex main.js already records
    case 'legendSpecies': return codexFish(profile).filter(f => f.rarity >= 4).length;
    case 'epicSpecies': return codexFish(profile).filter(f => f.rarity === 3).length;
    case 'rareSpecies': return codexFish(profile).filter(f => f.rarity === 2).length;
    case 'traitSpecies': return new Set(codexFish(profile).map(f => f.trait)).size;
    case 'weatherKinds': return Object.keys(s.weatherCounts || {}).length;
    case 'achievements': return (profile.achievements || []).length;
    case 'expeditionWins': return s.expeditionWins || 0;
    case 'zen': return s.zenCaught || 0;
    case 'stormCaught': return s.stormCaught || 0;
    case 'goldenRushCaught': return s.goldenRushCaught || 0;
    case 'nightCaught': return s.nightCaught || 0;
    case 'legendHuntCaught': return s.legendHuntCaught || 0;
    case 'bestKg': return Math.max(0, ...Object.values(profile.codex).map(c => c.best || 0));
    default: return 0;
  }
}
export function checkQuests(profile) {
  ensureProfile(profile);
  const s = profile.stats;
  // Cross-season career total: main.js resets careerCoins each season, which
  // capped career commissions/achievements at one season's earnings. Bank the
  // finished season whenever the counter drops.
  if (s._lastCareerCoins != null && (s.careerCoins || 0) < s._lastCareerCoins) {
    s._careerBanked = (s._careerBanked || 0) + s._lastCareerCoins;
  }
  s._lastCareerCoins = s.careerCoins || 0;
  s.careerCoinsLifetime = Math.max(s.careerCoinsLifetime || 0,
    (s._careerBanked || 0) + (s.careerCoins || 0));
  // Day-session archive: main.js calls checkQuests after every catch and once
  // at day end. A call with no new catch since the last one is the day ending,
  // so archive the session into profile.log and start a fresh day.
  if (s._lastCheckCaught != null && s._lastCheckCaught === (s.caught || 0) && s.session.count > 0) {
    profile.log.push({ count: s.session.count, kg: Math.round(s.session.kg * 10) / 10,
      coins: profile.bestDay || 0 });
    if (profile.log.length > 60) profile.log.splice(0, profile.log.length - 60);
    s.session = { count: 0, kg: 0 };
  }
  s._lastCheckCaught = s.caught || 0;
  const newly = [];
  const xpMul = applyCharmEffects(profile).xp; // xp charms fatten commission payouts
  for (const q of COMMISSIONS) {
    if (profile.questsDone.includes(q.id)) continue;
    if (questProgress(profile, q) >= q.target) {
      profile.questsDone.push(q.id); earnCoins(profile, Math.round(q.reward * xpMul)); newly.push(q);
    }
  }
  return newly;
}
export function canAfford(profile, price) { return profile.coins >= price; }
export function buyGear(profile, kind, id) {
  const table = { rod: RODS, reel: REELS, line: LINES }[kind];
  const item = table && table[id];
  if (!item) return { ok: false, why: 'no such gear' };
  const key = kind + id;
  if (profile.ownedGear.includes(key)) { profile.gear[kind] = id; return { ok: true, equipped: true }; }
  if (!canAfford(profile, item.price)) return { ok: false, why: 'not enough coins' };
  profile.coins -= item.price; profile.ownedGear.push(key); profile.gear[kind] = id;
  return { ok: true, bought: true };
}
export function buyBait(profile, id, qty = 5) {
  const bait = BAITS[id];
  if (!bait) return { ok: false, why: 'no such bait' };
  const cost = bait.price * qty;
  if (!canAfford(profile, cost)) {
    // never softlock: broke with an empty bait box gets a ledger-credit pack
    const totalStock = Object.values(profile.baitStock || {}).reduce((a, b) => a + b, 0);
    if (totalStock <= 0) {
      profile.baitStock[0] = (profile.baitStock[0] || 0) + 5;
      return { ok: true, cost: 0, emergency: true };
    }
    return { ok: false, why: 'not enough coins' };
  }
  profile.coins -= cost;
  profile.baitStock[id] = (profile.baitStock[id] || 0) + qty;
  return { ok: true, cost };
}
// Grant coins and remember lifetime earnings: waters unlock on what you have EARNED,
// so spending the purse on tackle can never re-lock a water you already opened.
export function earnCoins(profile, amount) {
  ensureProfile(profile);
  profile.coins += amount;
  profile.stats.lifetimeCoins = (profile.stats.lifetimeCoins || 0) + Math.max(0, amount);
  return profile.coins;
}
export function waterUnlocked(profile, waterId) {
  const earned = Math.max(profile.stats.lifetimeCoins || 0,
    profile.stats.careerCoins + profile.coins); // fallback keeps pre-lifetime saves unlocked
  return earned >= WATERS[waterId].unlock || waterId === 0;
}
export function serializeProfile(profile) { return JSON.stringify(profile); }
export function parseProfile(text) {
  try {
    const p = JSON.parse(text);
    if (!p || typeof p.coins !== 'number' || !p.gear || !p.stats) return null;
    const merged = Object.assign(freshProfile(), p);
    merged.stats = { ...freshProfile().stats, ...p.stats }; // old saves gain xp/snow/etc.
    return ensureProfile(merged);
  } catch { return null; }
}
export function tournamentScore(catches) {
  // weight + rarity, plus a species-diversity bonus: varying depth/bait to
  // log new species beats farming one common (probe: a pond field's winner
  // scores ~350; weight+rarity alone left a good 5 minutes near 250).
  const distinct = new Set(catches.map(c => c.fish.id)).size;
  return catches.reduce((sum, c) => sum + c.kg * 10 + c.fish.rarity * 25, 0)
    + Math.max(0, distinct - 1) * 12;
}

// ---- Charms: milestone draft, pick 1 of 3 (or skip for coins). Never a softlock:
// a pending choice persists in the profile, queues stack, all-owned pays coins instead.
export const CHARM_SKIP_COINS = 40;
export const CHARM_FULL_COINS = 150;
export function unownedCharms(profile) {
  ensureProfile(profile);
  return CHARMS.filter(c => !profile.charms.includes(c.id));
}
export function offerCharmChoice(profile, rng, reason = 'milestone') {
  ensureProfile(profile);
  if (profile.pendingCharmChoice) { profile.charmQueue++; return profile.pendingCharmChoice; }
  const pool = unownedCharms(profile);
  if (!pool.length) { earnCoins(profile, CHARM_FULL_COINS); return { coins: CHARM_FULL_COINS, reason }; }
  const roll = rng || makeRng(seedFromText(`charm-${profile.stats.caught}-${profile.charms.length}-${profile.coins}`));
  const options = [];
  const bag = [...pool];
  while (options.length < Math.min(3, bag.length)) {
    // rarer charms (higher numeric rarity / later catalogue rows) surface a little less often
    let total = 0;
    const weights = bag.map(c => { const w = 1 / (1 + (typeof c.rarity === 'number' ? c.rarity : 0)); total += w; return w; });
    let r = roll() * total, idx = 0;
    while (idx < bag.length - 1 && (r -= weights[idx]) > 0) idx++;
    options.push(bag.splice(idx, 1)[0].id);
  }
  profile.pendingCharmChoice = { optionIds: options, options, reason, skipCoins: CHARM_SKIP_COINS };
  return profile.pendingCharmChoice;
}
// choice: charm id, option index 0-2, or 'skip'/null/-1. Returns what was granted.
export function chooseCharm(profile, choice, rng) {
  ensureProfile(profile);
  const pending = profile.pendingCharmChoice;
  if (!pending) return { ok: false, why: 'no charm choice pending' };
  let granted;
  if (choice == null || choice === 'skip' || choice === -1) {
    earnCoins(profile, pending.skipCoins || CHARM_SKIP_COINS);
    granted = { ok: true, skipped: true, coins: pending.skipCoins || CHARM_SKIP_COINS };
  } else {
    const id = typeof choice === 'number' && choice >= 0 && choice < 3 && !pending.optionIds.includes(choice)
      ? pending.optionIds[choice] : choice;
    if (!pending.optionIds.includes(id)) return { ok: false, why: 'not one of the offered charms' };
    if (!profile.charms.includes(id)) profile.charms.push(id);
    granted = { ok: true, charm: CHARMS.find(c => c.id === id) || { id } };
  }
  profile.pendingCharmChoice = null;
  if (profile.charmQueue > 0) { profile.charmQueue--; granted.next = offerCharmChoice(profile, rng, 'queued milestone'); }
  return granted;
}
// Milestones: every 10 fish caught, every 5 commissions (a tier), every legend landed.
// Counters in the profile make each milestone fire exactly once, even across reloads.
export function noteCharmProgress(profile, rng, { fish = null } = {}) {
  ensureProfile(profile);
  const ms = profile.charmMilestones, offers = [];
  const catchTier = Math.floor((profile.stats.caught || 0) / 10);
  while (ms.catch < catchTier) { ms.catch++; offers.push(offerCharmChoice(profile, rng, `${ms.catch * 10} fish caught`)); }
  const commTier = Math.floor(profile.questsDone.length / 5);
  while (ms.commission < commTier) { ms.commission++; offers.push(offerCharmChoice(profile, rng, 'commission tier reached')); }
  if (fish && fish.rarity >= 4) { ms.legend++; offers.push(offerCharmChoice(profile, rng, `legend landed: ${fish.name}`)); }
  return offers;
}

// ---- Weather families: Mist/Drizzle count as rain, Squall/Gale as storm, etc. ----
// Uses the data layer's weather.stat when present, else this fallback map.
const WEATHER_STAT_FALLBACK = { Rain: 'rain', Drizzle: 'rain', Mist: 'rain', Storm: 'storm',
  Squall: 'storm', Gale: 'storm', Snow: 'snow', 'Hard Frost': 'snow', 'Golden Hour': 'dusk' };
export function weatherStat(weatherName) {
  const w = WEATHERS.find(x => x.name === weatherName);
  return (w && w.stat) || WEATHER_STAT_FALLBACK[weatherName] || null;
}
export function recordWeatherStat(profile, weatherName) {
  ensureProfile(profile);
  const family = weatherStat(weatherName);
  if (family) profile.stats[family] = (profile.stats[family] || 0) + 1;
  profile.stats.weatherCounts = profile.stats.weatherCounts || {};
  profile.stats.weatherCounts[weatherName] = (profile.stats.weatherCounts[weatherName] || 0) + 1;
  // called once per landed fish in main.js: feed the day-session log
  profile.stats.session.count++;
  profile.stats.session.kg = Math.round((profile.stats.session.kg + lastLandedKg) * 10) / 10;
  lastLandedKg = 0;
  return family;
}

// ---- Journal: per-water species completion, coin bonus at 50% and 100% (paid once) ----
export function journalProgress(profile) {
  ensureProfile(profile);
  const rows = WATERS.map(w => {
    const pool = fishInWater(w.id);
    const caught = pool.filter(f => profile.codex[f.id]).length;
    const pct = pool.length ? Math.round(caught / pool.length * 100) : 0;
    profile.journal[w.id] = pct;
    return { water: w.id, name: w.name, caught, total: pool.length, pct };
  });
  // overall summary rides on the array so render can read .done/.total/.pct directly
  rows.done = rows.reduce((s, r) => s + r.caught, 0);
  rows.total = rows.reduce((s, r) => s + r.total, 0);
  rows.pct = rows.total ? Math.round(rows.done / rows.total * 100) : 0;
  return rows;
}
export function updateJournal(profile) {
  const progress = journalProgress(profile), bonuses = [];
  for (const j of progress) {
    for (const mark of [50, 100]) {
      const key = `${j.water}:${mark}`;
      if (j.pct >= mark && !profile.journalPaid[key]) {
        profile.journalPaid[key] = true;
        const coins = (150 + j.water * 75) * (mark === 100 ? 2 : 1);
        earnCoins(profile, coins);
        bonuses.push({ water: j.water, name: j.name, pct: mark, coins });
      }
    }
  }
  return { progress, bonuses };
}

// ---- Deep Expedition: 12 bands (one per water), one oxygen tank, haul at risk ----
// State machine: 'diving' -> (land a fish) -> 'choice' -> descend / stay / surface.
// 'surfaced' banks the haul (win only with a final-band catch aboard); 'lost'
// (oxygen out underwater) forfeits the whole unbanked haul. Per-band rules:
// air pockets refund oxygen on a keep, drainMul scales oxygen burn.
// Knowledge (codex) is kept either way.
export function newExpedition() {
  return {
    band: 0, oxygen: 120, maxOxygen: 120, state: 'diving',
    haulCoins: 0, haulKg: 0, haulCount: 0, deepestBand: 0, trenchCatch: false,
    casts: 0, landed: 0, banked: 0, lostCoins: 0, won: false,
    airRefunded: 0, lastAir: 0, bandCatches: {},
  };
}
export function expeditionBand(exp) { return EXPEDITION_BANDS[exp.band]; }
// Oxygen burned per second while fighting / waiting, scaled by the band's
// drainMul rule (cold layer relief, tide/weed/vent surcharges).
const bandDrainMul = band => (EXPEDITION_BANDS[band] && EXPEDITION_BANDS[band].drainMul) || 1;
export function expeditionFightDrain(band) { return (0.08 + band * 0.025) * bandDrainMul(band); }
export function expeditionWaitDrain(band) { return (0.015 + band * 0.008) * bandDrainMul(band); }
function spendOxygen(exp, amount) {
  exp.oxygen = Math.max(0, Math.round((exp.oxygen - amount) * 10) / 10);
  if (exp.oxygen <= 0 && exp.state !== 'surfaced') {
    exp.state = 'lost'; exp.lostCoins = exp.haulCoins; exp.haulCoins = 0;
    return 'lost';
  }
  return null;
}
export function expeditionOnCast(exp) {
  if (exp.state === 'lost' || exp.state === 'surfaced') return { ok: false, why: 'expedition over' };
  exp.state = 'diving'; exp.casts++;
  const event = spendOxygen(exp, expeditionBand(exp).castOxygen);
  return { ok: true, event, cost: expeditionBand(exp).castOxygen };
}
export function expeditionDrain(exp, seconds, fighting) {
  if (exp.state !== 'diving') return null;
  const rate = fighting ? expeditionFightDrain(exp.band) : expeditionWaitDrain(exp.band);
  return spendOxygen(exp, rate * seconds);
}
export function expeditionOnLand(exp, entry) {
  exp.haulCoins += entry.coins; exp.haulKg += entry.kg; exp.haulCount++; exp.landed++;
  exp.deepestBand = Math.max(exp.deepestBand, exp.band);
  exp.bandCatches = exp.bandCatches || {};
  exp.bandCatches[exp.band] = (exp.bandCatches[exp.band] || 0) + 1;
  if (exp.band === EXPEDITION_BANDS.length - 1) exp.trenchCatch = true;
  // air-pocket bands refund oxygen on a keep, never above a full tank
  const air = expeditionBand(exp).air || 0;
  exp.lastAir = Math.min(air, Math.max(0, exp.maxOxygen - exp.oxygen));
  exp.oxygen = Math.round((exp.oxygen + exp.lastAir) * 10) / 10;
  exp.airRefunded = (exp.airRefunded || 0) + exp.lastAir;
  if (exp.state === 'diving') exp.state = 'choice';
  return exp;
}
// What the choice panel must show before the player gambles: costs and the reserve left.
export function expeditionForecast(exp) {
  const next = EXPEDITION_BANDS[exp.band + 1] || null;
  return {
    oxygen: exp.oxygen, haulCoins: exp.haulCoins, band: exp.band,
    canDescend: !!next && exp.oxygen > next.descendOxygen + next.castOxygen,
    descendCost: next ? next.descendOxygen : 0,
    nextCastCost: next ? next.castOxygen : 0,
    reserveAfterDescend: next ? Math.round((exp.oxygen - next.descendOxygen - next.castOxygen) * 10) / 10 : 0,
    nextBonus: next ? next.haulBonus : expeditionBand(exp).haulBonus,
    bands: EXPEDITION_BANDS.length,
    bandName: expeditionBand(exp).name, bandRule: expeditionBand(exp).rule,
    air: expeditionBand(exp).air || 0,
    nextName: next ? next.name : null, nextRule: next ? next.rule : null,
    nextAir: next ? next.air || 0 : 0,
    winIfSurface: exp.trenchCatch,
  };
}
export function expeditionDescend(exp) {
  const next = EXPEDITION_BANDS[exp.band + 1];
  if (!next) return { ok: false, why: 'already at the Ninth Deep' };
  if (exp.oxygen <= next.descendOxygen + next.castOxygen) {
    return { ok: false, why: 'not enough oxygen to descend and cast' };
  }
  exp.band++;
  exp.deepestBand = Math.max(exp.deepestBand, exp.band);
  exp.state = 'diving';
  const event = spendOxygen(exp, next.descendOxygen);
  return { ok: true, event, band: exp.band, cost: next.descendOxygen };
}
export function expeditionStay(exp) {
  if (exp.state === 'choice') exp.state = 'diving';
  return exp;
}
export function expeditionSurface(exp) {
  if (exp.state === 'lost') return { ok: false, why: 'haul already lost' };
  exp.state = 'surfaced';
  exp.banked = exp.haulCoins;
  exp.won = exp.trenchCatch;
  return { ok: true, banked: exp.banked, won: exp.won };
}
