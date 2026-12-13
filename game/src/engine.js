// Pure rules for Tideledger: seeded chance, bite odds, the tension fight, prices, commissions.
// No DOM here, so test.mjs can hammer every rule headlessly.
import { FISH, fishInWater } from './data-fish.js';
import { BAITS, COMMISSIONS, EXPEDITION_BANDS, LINES, REELS, RODS, WATERS, WEATHERS, phaseForHour } from './data-world.js';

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

export function biteRate({ weather, hour, bait, fish, depth }) {
  const w = WEATHERS.find(x => x.name === weather) || WEATHERS[0];
  const phase = phaseForHour(hour);
  const depthMatch = 1 - Math.abs(fish.depth - depth) * 0.28;
  const baitMatch = bait.water === fish.water ? 1.35 : 0.75;
  const rarityDrag = 1 - fish.rarity * 0.13;
  return clamp(0.16 * w.bite * phase.bite * depthMatch * baitMatch * bait.lure * rarityDrag, 0.005, 0.95);
}

export function pickFish(rng, waterId, bait, depth, hour, weather) {
  const pool = fishInWater(waterId);
  let total = 0;
  const weights = pool.map(f => {
    const rarityW = [46, 26, 13, 5, 1.4][f.rarity] * (1 + bait.rarityBoost * f.rarity * 0.4);
    const w = rarityW * biteRate({ weather, hour, bait, fish: f, depth });
    total += w; return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) return pool[i]; }
  return pool[pool.length - 1];
}

export function rollWeight(rng, fish) {
  const spread = 0.55 + rng() * 0.9 + (rng() < 0.06 ? rng() * 0.8 : 0);
  return Math.max(0.05, Math.round(fish.weight * spread * 10) / 10);
}
export function priceFor(fish, kg, goldenSeconds) {
  const sizeBonus = kg / Math.max(0.1, fish.weight);
  const craft = 1 + Math.min(0.5, goldenSeconds * 0.03);
  return Math.max(1, Math.round(fish.price * (0.6 + sizeBonus * 0.55) * craft));
}
export function gradeFor(fish, kg) {
  const ratio = kg / Math.max(0.1, fish.weight);
  if (ratio >= 1.55) return 'Trophy';
  if (ratio >= 1.2) return 'Fine';
  if (ratio >= 0.85) return 'Fair';
  return 'Small';
}

// The fight: tension 0..100. Golden band 42..72 builds the Ledger multiplier and drains the
// fish fastest. Above the line's safe limit the line frays; below 14 the hook works loose.
// Fish telegraph surges (tell -1 left / +1 right); leaning the other way counters them.
export function newFight(fish, kg, gear, opts = {}) {
  return {
    fish, kg, distance: Math.min(95, 34 + kg * 1.15), tension: 48,
    stamina: fish.stamina * (0.7 + kg / Math.max(1, fish.weight) * 0.5),
    maxStamina: fish.stamina * (0.7 + kg / Math.max(1, fish.weight) * 0.5), fray: 0, slack: 0, golden: 0, counters: 0, tell: 0, tellTimer: 1.6,
    surge: 0, surgeDir: 0, phase: rngPhase(fish),
    // expedition pressure squeezes the safe tension limit the deeper you fight
    safeLimit: clamp(58 + LINES[gear.line].strength * 0.24 - Math.max(0, (opts.pressure || 1) - 1) * 2, 52, 96),
    drag: REELS[gear.reel].drag, power: RODS[gear.rod].power, time: 0, done: null,
  };
}
function rngPhase(fish) { return (fish.id * 0.618) % 6.28; }

export function stepFight(f, dt, input, rng) {
  if (f.done) return f;
  f.time += dt;
  // a tiring fish pulls weaker and surges softer; a spent fish wallows and comes to hand
  const staminaFrac = clamp(f.stamina / Math.max(1, f.maxStamina), 0, 1);
  const vigour = 0.45 + 0.55 * staminaFrac;
  const fishPull = f.fish.strength * 0.22 * vigour * (0.55 + 0.45 * Math.sin(f.time * 1.7 + f.phase));
  f.tellTimer -= dt;
  if (f.tellTimer <= 0 && f.surge <= 0) {
    f.tell = rng() < 0.5 ? -1 : 1;
    f.tellTimer = 0.85; f.surge = -0.85; // negative surge = telegraph window
  }
  if (f.surge < 0) {
    f.surge += dt;
    if (f.surge >= 0) {
      f.surgeDir = f.tell; f.surge = 0.7 + f.fish.rarity * 0.12;
      if (input.lean === -f.tell && f.tell !== 0) { f.counters++; f.stamina -= 7; f.tension -= 9; }
      f.tell = 0;
    }
  }
  let surgePull = 0;
  if (f.surge > 0) {
    f.surge -= dt;
    surgePull = f.fish.strength * 0.48 * vigour * (f.surgeDir === input.lean ? 1.25 : 0.8);
  }
  const reelPull = input.reel ? 25 + 9 * f.drag : -13; // better drags gain line without spiking tension as hard
  const giveLine = input.give ? -30 : 0;
  f.tension = clamp(f.tension + (fishPull + surgePull + reelPull + giveLine - 10) * dt, 0, 112);
  const golden = f.tension >= 42 && f.tension <= 72;
  if (golden) { f.golden += dt; f.stamina -= dt * (7 + f.power * 3); }
  else if (f.tension > 72) f.stamina -= dt * 3.2;
  if (input.reel && f.tension > 22) {
    f.distance -= dt * (2.7 * Math.sqrt(f.power * f.drag)) * (f.stamina <= 0 ? 2.0 : 1.35 - staminaFrac * 0.35);
    f.stamina -= dt * 2.4;
  } else if (!input.reel) {
    // a spent fish cannot take line back; it wallows toward the net
    f.distance += f.stamina <= 0 ? -dt * 1.6 : dt * (f.surge > 0 ? 2.3 : 0.55) * vigour;
  }
  if (f.time > 60) f.stamina -= dt * 6; // no fight stalemates forever
  f.stamina = Math.max(0, f.stamina);
  f.distance = clamp(f.distance, 0, 120);
  if (f.tension > f.safeLimit) f.fray += dt * (f.tension - f.safeLimit) * 0.34;
  else f.fray = Math.max(0, f.fray - dt * 2);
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
      casts: 0, zenCaught: 0, expeditionWins: 0, expeditionBestHaul: 0, expeditionLost: 0 },
    questsDone: [], achievements: [], bestDay: 0, seasonWon: false,
  };
}

export function questProgress(profile, quest) {
  const s = profile.stats;
  switch (quest.kind) {
    case 'catch': return Math.max(0, ...profile.log.map(d => d.count), 0);
    case 'weight': return Math.max(0, ...profile.log.map(d => d.kg), 0);
    case 'coins': return Math.max(0, ...profile.log.map(d => d.coins), 0);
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
    case 'abyss': return s.abyss;
    case 'careerCoins': return s.careerCoins;
    case 'big': return s.big;
    case 'combo': return s.combo || 0;
    case 'patient': return s.patient || 0;
    case 'sell': return s.sold;
    case 'sellCoins': return s.soldCoins;
    case 'quests': return profile.questsDone.length;
    default: return 0;
  }
}
export function checkQuests(profile) {
  const newly = [];
  for (const q of COMMISSIONS) {
    if (profile.questsDone.includes(q.id)) continue;
    if (questProgress(profile, q) >= q.target) {
      profile.questsDone.push(q.id); profile.coins += q.reward; newly.push(q);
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
  if (!canAfford(profile, cost)) return { ok: false, why: 'not enough coins' };
  profile.coins -= cost;
  profile.baitStock[id] = (profile.baitStock[id] || 0) + qty;
  return { ok: true, cost };
}
export function waterUnlocked(profile, waterId) {
  return profile.stats.careerCoins + profile.coins >= WATERS[waterId].unlock || waterId === 0;
}
export function serializeProfile(profile) { return JSON.stringify(profile); }
export function parseProfile(text) {
  try {
    const p = JSON.parse(text);
    if (!p || typeof p.coins !== 'number' || !p.gear || !p.stats) return null;
    return Object.assign(freshProfile(), p);
  } catch { return null; }
}
export function tournamentScore(catches) {
  return catches.reduce((sum, c) => sum + c.kg * 10 + c.fish.rarity * 25, 0);
}

// ---- Deep Expedition: 8 bands, one oxygen tank, haul at risk until you surface ----
// State machine: 'diving' -> (land a fish) -> 'choice' -> descend / stay / surface.
// 'surfaced' banks the haul (win only with a Trench catch aboard); 'lost' (oxygen out
// underwater) forfeits the whole unbanked haul. Knowledge (codex) is kept either way.
export function newExpedition() {
  return {
    band: 0, oxygen: 120, maxOxygen: 120, state: 'diving',
    haulCoins: 0, haulKg: 0, haulCount: 0, deepestBand: 0, trenchCatch: false,
    casts: 0, landed: 0, banked: 0, lostCoins: 0, won: false,
  };
}
export function expeditionBand(exp) { return EXPEDITION_BANDS[exp.band]; }
// Oxygen burned per second while fighting / waiting at this band's pressure.
export function expeditionFightDrain(band) { return 0.12 + band * 0.06; }
export function expeditionWaitDrain(band) { return 0.03 + band * 0.02; }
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
  if (exp.band === 7) exp.trenchCatch = true;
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
    winIfSurface: exp.trenchCatch,
  };
}
export function expeditionDescend(exp) {
  const next = EXPEDITION_BANDS[exp.band + 1];
  if (!next) return { ok: false, why: 'already at the Trench floor' };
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
