// Tideledger rules test: data integrity, bite odds, tension fights, economy, commissions, saves.
import { FISH, RARITY_NAMES, fishInWater } from './game/src/data-fish.js';
import { ACHIEVEMENTS, BAITS, COMMISSIONS, EXPEDITION_BANDS, GEAR, LINES, MODES, REELS, RIVALS, RODS, WATERS, WEATHERS, phaseForHour } from './game/src/data-world.js';
import {
  biteRate, buyBait, buyGear, checkQuests, clamp, expeditionDescend, expeditionDrain,
  expeditionFightDrain, expeditionForecast, expeditionOnCast, expeditionOnLand, expeditionStay,
  expeditionSurface, expeditionWaitDrain, freshProfile, gradeFor, idlePolicy, makeRng,
  mashPolicy, newExpedition, newFight, parseProfile, pickFish, priceFor, questProgress, rollWeight, seedFromText,
  serializeProfile, simulateFight, smartPolicy, stepFight, tournamentScore, waterUnlocked,
} from './game/src/engine.js';

let passed = 0, failed = 0;
const failures = [];
function ok(cond, label) {
  if (cond) passed++;
  else { failed++; if (failures.length < 30) failures.push(label); }
}
function eq(a, b, label) { ok(a === b, `${label}: ${a} !== ${b}`); }

// ---- catalogue depth ----
eq(FISH.length, 88, '88 fish');
eq(WATERS.length, 8, '8 waters');
eq(BAITS.length, 28, '28 baits');
eq(GEAR.length, 18, '18 gear');
eq(RODS.length + REELS.length + LINES.length, 18, '6+6+6 gear');
eq(COMMISSIONS.length, 40, '40 commissions');
eq(ACHIEVEMENTS.length, 36, '36 achievements');
eq(MODES.length, 4, '4 modes');
eq(RIVALS.length, 7, '7 rivals');
eq(new Set(FISH.map(f => f.name)).size, 88, 'unique fish names');
eq(new Set(BAITS.map(b => b.name)).size, 28, 'unique bait names');
eq(new Set(COMMISSIONS.map(q => q.name)).size, 40, 'unique commissions');

for (const water of WATERS) {
  const pool = fishInWater(water.id);
  eq(pool.length, 11, `${water.name} has 11 species`);
  ok(pool.some(f => f.rarity === 4), `${water.name} has a legend`);
  ok(pool.some(f => f.rarity === 0), `${water.name} has commons`);
  ok(pool.some(f => f.depth === 0) && pool.some(f => f.depth === 3), `${water.name} spans depths`);
  ok(water.unlock >= 0, `${water.name} unlock sane`);
}
for (let i = 1; i < WATERS.length; i++) ok(WATERS[i].unlock > WATERS[i - 1].unlock, 'unlock ladder rises');

for (const fish of FISH) {
  ok(fish.weight > 0 && fish.price > 0, `${fish.name} weight/price positive`);
  ok(fish.rarity >= 0 && fish.rarity <= 4, `${fish.name} rarity in range`);
  ok(fish.depth >= 0 && fish.depth <= 3, `${fish.name} depth in range`);
  ok(fish.water >= 0 && fish.water < 8, `${fish.name} water in range`);
  ok(fish.note.length > 8, `${fish.name} has codex note`);
  ok(fish.strength > 0 && fish.stamina > 0 && fish.speed > 0, `${fish.name} fight stats`);
  ok(/^#[0-9a-f]{6}$/i.test(fish.body) && /^#[0-9a-f]{6}$/i.test(fish.fin), `${fish.name} colours`);
  ok(RARITY_NAMES[fish.rarity], `${fish.name} rarity named`);
}
for (const bait of BAITS) {
  ok(bait.price > 0 && bait.lure > 0, `${bait.name} priced`);
  ok(bait.water >= 0 && bait.water < 8 && bait.depth >= 0 && bait.depth <= 3, `${bait.name} matched`);
}
for (const table of [RODS, REELS, LINES]) {
  for (let i = 1; i < table.length; i++) ok(table[i].price > table[i - 1].price, 'gear price ladder');
  eq(table[0].price, 0, 'starter gear free');
}
for (const q of COMMISSIONS) ok(q.target > 0 && q.reward > 0 && q.desc.length > 5, `commission ${q.name}`);
for (const w of WEATHERS) ok(w.bite > 0 && w.tension > 0, `weather ${w.name}`);

// ---- bite odds: spot, time, bait and depth all matter ----
for (const fish of FISH) {
  const matched = BAITS.find(b => b.water === fish.water);
  const wrong = BAITS.find(b => b.water !== fish.water);
  const good = biteRate({ weather: 'Golden Hour', hour: 18, bait: matched, fish, depth: fish.depth });
  const badDepth = biteRate({ weather: 'Golden Hour', hour: 18, bait: matched, fish, depth: (fish.depth + 2) % 4 });
  const badBait = biteRate({ weather: 'Golden Hour', hour: 18, bait: wrong, fish, depth: fish.depth });
  const midday = biteRate({ weather: 'Calm', hour: 12, bait: matched, fish, depth: fish.depth });
  ok(good > badDepth, `${fish.name}: right depth bites more`);
  ok(good > badBait, `${fish.name}: matched bait bites more`);
  ok(good > midday, `${fish.name}: golden hour beats midday`);
  ok(good > 0 && good <= 0.95, `${fish.name}: rate bounded`);
}
ok(phaseForHour(6).bite > phaseForHour(12).bite, 'dawn beats midday');
ok(phaseForHour(18).name === 'Golden Hour', 'golden hour phase');

// ---- picking + weights + prices ----
for (let water = 0; water < 8; water++) {
  const rng = makeRng(1000 + water);
  const seen = new Set();
  for (let i = 0; i < 400; i++) {
    const fish = pickFish(rng, water, BAITS[water * 3], i % 4, 7 + (i % 12), 'Calm');
    eq(fish.water, water, 'picked fish lives in water');
    seen.add(fish.id);
    const kg = rollWeight(rng, fish);
    ok(kg >= 0.05 && kg < fish.weight * 2.6, 'weight in plausible band');
    const price = priceFor(fish, kg, 0);
    ok(price >= 1, 'price at least 1');
    ok(priceFor(fish, kg, 10) >= price, 'golden craft never lowers price');
    ok(['Small', 'Fair', 'Fine', 'Trophy'].includes(gradeFor(fish, kg)), 'grade named');
  }
  ok(seen.size >= 8, `water ${water} variety seen (${seen.size})`);
}
// rarity is actually rare
{
  const rng = makeRng(42);
  let legends = 0, commons = 0;
  for (let i = 0; i < 6000; i++) {
    const f = pickFish(rng, i % 8, BAITS[1], i % 4, 18, 'Golden Hour');
    if (f.rarity === 4) legends++;
    if (f.rarity === 0) commons++;
  }
  ok(legends < commons / 4, `legends rare (${legends} vs ${commons} commons)`);
  ok(legends > 0, 'legends possible');
}

// ---- the fight: reading beats mashing beats idling ----
const starter = { rod: 0, reel: 0, line: 0 };
const pro = { rod: 5, reel: 5, line: 5 };
let smartWins = 0, mashWins = 0, idleWins = 0, fights = 0;
for (const fish of FISH) {
  for (const seed of [11, 97]) {
    fights++;
    const kg = fish.weight;
    if (simulateFight(fish, kg, pro, smartPolicy, seed + fish.id).done === 'landed') smartWins++;
    if (simulateFight(fish, kg, pro, mashPolicy, seed + fish.id).done === 'landed') mashWins++;
    if (simulateFight(fish, kg, pro, idlePolicy, seed + fish.id).done === 'landed') idleWins++;
  }
}
ok(smartWins > mashWins, `reading the fight beats mashing (${smartWins} vs ${mashWins}/${fights})`);
ok(mashWins >= idleWins, 'mashing at least idling');
eq(idleWins, 0, 'idling never lands a fish');
ok(smartWins / fights > 0.55, `skilled angler lands most fish (${smartWins}/${fights})`);

// gear matters against the same legend
{
  const legend = FISH[87];
  let weak = 0, strong = 0;
  for (let seed = 1; seed <= 24; seed++) {
    if (simulateFight(legend, 48, starter, smartPolicy, seed).done === 'landed') weak++;
    if (simulateFight(legend, 48, pro, smartPolicy, seed).done === 'landed') strong++;
  }
  ok(strong >= weak, `tackle upgrades help vs legend (${strong} vs ${weak})`);
}
// tension invariants under random input
for (let trial = 0; trial < 260; trial++) {
  const rng = makeRng(trial * 7 + 3);
  const fish = FISH[trial % 88];
  const f = newFight(fish, fish.weight * (0.6 + rng()), { rod: trial % 6, reel: trial % 6, line: trial % 6 });
  for (let t = 0; t < 900 && !f.done; t++) {
    stepFight(f, 1 / 30, { reel: rng() < 0.6, give: rng() < 0.15, lean: Math.floor(rng() * 3) - 1 }, rng);
    ok(f.tension >= 0 && f.tension <= 112, 'tension bounded');
    ok(f.distance >= 0 && f.distance <= 120, 'distance bounded');
    ok(Number.isFinite(f.stamina) && Number.isFinite(f.fray), 'fight state finite');
  }
  ok(['landed', 'snapped', 'escaped', 'spooled', null].includes(f.done), 'fight outcome named');
}
// every species' fight terminates under skilled play, stamina never negative
for (const fish of FISH) {
  const f = simulateFight(fish, fish.weight, pro, smartPolicy, 500 + fish.id);
  ok(f.done !== null, `${fish.name} fight terminates (${f.done})`);
  ok(f.time <= 120, `${fish.name} fight ends in time (${f.time.toFixed(1)}s)`);
  ok(f.stamina >= 0, `${fish.name} stamina floored at zero`);
}
// countering tells is rewarded
{
  let counters = 0;
  for (let seed = 1; seed <= 30; seed++) {
    counters += simulateFight(FISH[32], 12, pro, smartPolicy, seed).counters;
  }
  ok(counters > 20, `tells get countered (${counters})`);
}

// ---- economy ----
{
  const p = freshProfile();
  eq(p.coins, 60, 'starting purse');
  ok(!buyGear(p, 'rod', 5).ok, 'cannot buy legend rod broke');
  eq(p.coins, 60, 'failed buy keeps coins');
  p.coins = 5000;
  ok(buyGear(p, 'rod', 3).ok && p.gear.rod === 3, 'buy+equip rod');
  const after = p.coins;
  ok(buyGear(p, 'rod', 3).ok && p.coins === after, 're-equip is free');
  ok(buyBait(p, 25, 5).ok && p.baitStock[25] === 5, 'buy bait stock');
  ok(!buyBait(p, 99).ok && !buyGear(p, 'hat', 1).ok, 'bad items refused');
  ok(waterUnlocked(p, 0), 'pond open');
  const rich = freshProfile(); rich.stats.careerCoins = 5000;
  ok(WATERS.every(w => waterUnlocked(rich, w.id)), 'rich career unlocks all waters');
  const poor = freshProfile(); poor.coins = 0;
  ok(!waterUnlocked(poor, 7), 'abyss locked when poor');
}

// ---- commissions ----
{
  const p = freshProfile();
  eq(checkQuests(p).length, 0, 'no free commissions');
  p.log = [{ count: 9, kg: 14, coins: 260 }];
  p.codex = { 8: { count: 1, best: 12 } };
  p.stats.released = 6; p.stats.perfect = 6; p.stats.golden = 25; p.stats.counters = 12;
  const done = checkQuests(p);
  ok(done.length >= 6, `commissions complete (${done.length})`);
  ok(p.coins > 60, 'commissions pay coins');
  eq(checkQuests(p).length, 0, 'commissions pay once');
  for (const q of COMMISSIONS) ok(questProgress(p, q) >= 0, `progress readable: ${q.name}`);
  const full = freshProfile();
  full.codex = Object.fromEntries(FISH.map(f => [f.id, { count: 1, best: f.weight }]));
  eq(questProgress(full, COMMISSIONS.find(q => q.name === 'Full Ledger')), 88, 'full codex counts');
}

// ---- determinism + save round-trip ----
{
  const a = makeRng(1234), b = makeRng(1234);
  for (let i = 0; i < 200; i++) eq(a(), b(), 'seeded rng deterministic');
  eq(seedFromText('2026-12-14'), seedFromText('2026-12-14'), 'daily seed stable');
  ok(seedFromText('2026-12-14') !== seedFromText('2026-12-15'), 'daily seed changes');
  const p = freshProfile();
  p.coins = 777; p.codex = { 8: { count: 3, best: 12.8 } }; p.questsDone = [0, 1];
  const back = parseProfile(serializeProfile(p));
  eq(back.coins, 777, 'save coins round-trip');
  eq(back.codex[8].best, 12.8, 'save codex round-trip');
  eq(parseProfile('not json'), null, 'corrupt save refused');
  eq(parseProfile('{"coins":"lots"}'), null, 'wrong-shape save refused');
  eq(clamp(5, 0, 3), 3, 'clamp high'); eq(clamp(-2, 0, 3), 0, 'clamp low');
  ok(tournamentScore([{ kg: 10, fish: FISH[8] }]) > tournamentScore([{ kg: 1, fish: FISH[0] }]), 'tournament scoring');
}


// ---- achievements: every badge states its condition, none is filler ----
eq(new Set(ACHIEVEMENTS.map(a => a.desc)).size, 36, 'unique achievement descriptions');
for (const ach of ACHIEVEMENTS) {
  ok(ach.desc.length >= 28, `${ach.name} desc is specific (${ach.desc.length} chars)`);
  ok(!/milestone/i.test(ach.desc), `${ach.name} desc is not generic filler`);
  ok(/[0-9]|first|Rare|Epic|Legend|Tournament|Trench|rain|storm|dawn|dusk|deep|surface|perfect|golden|surge|release/i.test(ach.desc),
    `${ach.name} desc names its condition`);
}

// ---- Deep Expedition: bands, oxygen budget, the descend/surface gamble ----
eq(EXPEDITION_BANDS.length, 8, '8 expedition bands');
for (let i = 0; i < 8; i++) {
  const band = EXPEDITION_BANDS[i];
  eq(band.band, i, `band ${i} indexed`);
  ok(band.depthM > 0 && band.pressure >= 1 && band.castOxygen > 0, `band ${i} depth/pressure/cost`);
  ok(band.haulBonus >= 1, `band ${i} haul bonus sane`);
  if (i > 0) {
    ok(band.depthM > EXPEDITION_BANDS[i - 1].depthM, 'bands get deeper');
    ok(band.pressure > EXPEDITION_BANDS[i - 1].pressure, 'pressure rises');
    ok(band.haulBonus > EXPEDITION_BANDS[i - 1].haulBonus, 'deeper pays more');
    ok(band.descendOxygen > 0, 'descending costs oxygen');
  }
  ok(expeditionFightDrain(i) > expeditionWaitDrain(i), `band ${i} fighting drains faster than waiting`);
  if (i > 0) ok(expeditionFightDrain(i) > expeditionFightDrain(i - 1), 'fight drain rises with depth');
}
{
  // an efficient descent is winnable: one cast + one 12 s fight per band, then surface
  const exp = newExpedition();
  eq(exp.oxygen, 120, 'expedition oxygen tank');
  eq(exp.state, 'diving', 'expedition starts diving');
  for (let band = 0; band < 8; band++) {
    eq(exp.band, band, `reached band ${band}`);
    ok(expeditionOnCast(exp).ok, `cast at band ${band}`);
    eq(expeditionDrain(exp, 12, true), null, `fight at band ${band} keeps oxygen`);
    expeditionOnLand(exp, { coins: 100 + band * 50, kg: 2 });
    eq(exp.state, 'choice', 'landing offers the gamble');
    const f = expeditionForecast(exp);
    eq(f.haulCoins, exp.haulCoins, 'forecast shows haul at risk');
    if (band < 7) {
      ok(f.canDescend, `can descend from band ${band} on an efficient run`);
      ok(f.reserveAfterDescend > 0, 'forecast reserve positive');
      ok(expeditionDescend(exp).ok, `descend to band ${band + 1}`);
      eq(exp.state, 'diving', 'descending resumes the dive');
    }
  }
  ok(exp.trenchCatch, 'trench catch recorded');
  ok(exp.oxygen > 0, `efficient expedition surfaces with oxygen to spare (${exp.oxygen})`);
  const surface = expeditionSurface(exp);
  ok(surface.ok && surface.won, 'surfacing with a Trench catch WINS');
  eq(surface.banked, 100 + 150 + 200 + 250 + 300 + 350 + 400 + 450, 'whole haul banked');
  eq(exp.state, 'surfaced', 'expedition ends surfaced');
}
{
  // surfacing early banks the haul but does not win
  const exp = newExpedition();
  expeditionOnCast(exp);
  expeditionOnLand(exp, { coins: 80, kg: 1.5 });
  expeditionDescend(exp);
  expeditionOnCast(exp);
  expeditionOnLand(exp, { coins: 120, kg: 2 });
  const surface = expeditionSurface(exp);
  ok(surface.ok && !surface.won, 'early surface banks without winning');
  eq(surface.banked, 200, 'early haul banked in full');
}
{
  // greed at the Trench floor: oxygen out underwater loses the entire haul
  const exp = newExpedition();
  exp.band = 7; exp.oxygen = 20;
  expeditionOnLand(exp, { coins: 900, kg: 30 });
  ok(exp.trenchCatch, 'greedy run has the trench catch');
  expeditionStay(exp);
  let event = null;
  for (let i = 0; i < 10 && event !== 'lost'; i++) {
    event = expeditionOnCast(exp).event || expeditionDrain(exp, 12, true);
  }
  eq(event, 'lost', 'oxygen out underwater is a loss');
  eq(exp.state, 'lost', 'expedition state lost');
  eq(exp.lostCoins, 900, 'entire haul forfeited');
  eq(exp.haulCoins, 0, 'hold empty after loss');
  ok(!expeditionSurface(exp).ok, 'cannot surface-bank a lost haul');
}
{
  // the forecast refuses a descent the tank cannot pay for
  const exp = newExpedition();
  exp.band = 5; exp.oxygen = 12;
  expeditionOnLand(exp, { coins: 300, kg: 4 });
  const f = expeditionForecast(exp);
  ok(!f.canDescend, 'forecast blocks unaffordable descent');
  ok(!expeditionDescend(exp).ok, 'descend refused on low oxygen');
  eq(exp.band, 5, 'refused descent stays on band');
  const surface = expeditionSurface(exp);
  ok(surface.ok && surface.banked === 300, 'low-oxygen surface still banks');
  // pressure squeezes the safe tension limit
  const calm = newFight(FISH[87], 48, pro);
  const deep = newFight(FISH[87], 48, pro, { pressure: EXPEDITION_BANDS[7].pressure });
  ok(deep.safeLimit < calm.safeLimit, `Trench pressure tightens safe limit (${deep.safeLimit} < ${calm.safeLimit})`);
  ok(deep.safeLimit >= 52, 'safe limit stays playable');
  // haul bonus actually multiplies value
  ok(Math.round(priceFor(FISH[87], 48, 0) * EXPEDITION_BANDS[7].haulBonus) > priceFor(FISH[87], 48, 0),
    'Trench haul bonus pays');
}

console.log(`Tideledger tests: ${passed} passed, ${failed} failed`);
if (failures.length) { console.log('First failures:\n' + failures.join('\n')); process.exit(1); }
