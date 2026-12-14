// Tideledger rules test: data integrity, bite odds, tension fights, economy, commissions, saves.
import { readFileSync } from 'node:fs';
import { ALL_MODES, EXTRA_MODES, TITLE_MODE_ROWS } from './game/src/render.js';
import { FISH, RARITY_NAMES, TRAITS, fishInWater } from './game/src/data-fish.js';
import { ACHIEVEMENTS, BAITS, CHARMS, COMMISSIONS, EVENTS, EXPEDITION_BANDS, GEAR, LINES, MODES, REELS, RIVALS, RODS, WATERS, WEATHERS, phaseForHour } from './game/src/data-world.js';
import {
  biteRate, buyBait, buyGear, checkQuests, clamp, expeditionDescend, expeditionDrain,
  expeditionFightDrain, expeditionForecast, expeditionOnCast, expeditionOnLand, expeditionStay,
  expeditionSurface, expeditionWaitDrain, freshProfile, gradeFor, idlePolicy, makeRng,
  mashPolicy, newExpedition, newFight, parseProfile, pickFish, priceFor, questProgress, rollWeight, seedFromText,
  serializeProfile, simulateFight, smartPolicy, stepFight, tournamentScore, waterRule, waterUnlocked, weatherTensionMul,
} from './game/src/engine.js';

let passed = 0, failed = 0;
const failures = [];
function ok(cond, label) {
  if (cond) passed++;
  else { failed++; if (failures.length < 30) failures.push(label); }
}
function eq(a, b, label) { ok(a === b, `${label}: ${a} !== ${b}`); }

// ---- catalogue depth ----
eq(FISH.length, 1152, '1152 fish');
eq(FISH.filter(f => f.rarity === 4).length, 72, '72 legends');
eq(WATERS.length, 12, '12 waters');
eq(BAITS.length, 432, '432 baits');
eq(GEAR.length, 180, '180 gear');
eq(RODS.length + REELS.length + LINES.length, 180, '60+60+60 gear');
eq(RODS.length, 60, '60 rods'); eq(REELS.length, 60, '60 reels'); eq(LINES.length, 60, '60 lines');
eq(COMMISSIONS.length, 540, '540 commissions');
eq(ACHIEVEMENTS.length, 432, '432 achievements');
eq(CHARMS.length, 192, '192 charms');
eq(EVENTS.length, 144, '144 day events');
eq(TRAITS.length, 96, '96 fish traits');
eq(ALL_MODES.length, 8, '8 modes');
eq(RIVALS.length, 96, '96 rivals');
eq(WEATHERS.length, 48, '48 weathers');
eq(new Set(FISH.map(f => f.name)).size, 1152, 'unique fish names');
eq(new Set(BAITS.map(b => b.name)).size, 432, 'unique bait names');
eq(new Set(COMMISSIONS.map(q => q.name)).size, 540, 'unique commissions');
eq(new Set(GEAR.map(g => g.name)).size, 180, 'unique gear names');
eq(new Set(ACHIEVEMENTS.map(a => a.name)).size, 432, 'unique achievement names');
eq(new Set(CHARMS.map(ch => ch.name)).size, 192, 'unique charm names');
eq(new Set(EVENTS.map(e => e.name)).size, 144, 'unique event names');
eq(new Set(TRAITS.map(t => t.name)).size, 96, 'unique trait names');
eq(new Set(RIVALS.map(r => r.name)).size, 96, 'unique rival names');
eq(new Set(WEATHERS.map(w => w.name)).size, 48, 'unique weather names');
eq(new Set(ALL_MODES.map(m => m.id)).size, 8, 'unique mode ids');
eq(new Set(ALL_MODES.map(m => m.name)).size, 8, 'unique mode names');

// ---- the two challenge modes: definitions + wiring ----
{
  const storm = ALL_MODES.find(m => m.id === 'storm');
  const golden = ALL_MODES.find(m => m.id === 'golden');
  ok(storm && golden, 'Storm Chase and Golden Hour Rush are in ALL_MODES');
  eq(EXTRA_MODES.length, 2, 'two runtime-extended modes');
  eq(ALL_MODES[6].id, 'storm', 'Storm Chase is mode 7 (key 7)');
  eq(ALL_MODES[7].id, 'golden', 'Golden Hour Rush is mode 8 (key 8)');
  eq(storm.target, 10, 'storm target 10 fish');
  eq(golden.target, 6, 'golden target 6 fish');
  ok(storm.bonus > 0 && golden.bonus > 0, 'challenge win bonuses set');
  ok(storm.tag.length > 20 && golden.tag.length > 20, 'challenge tags explain the rules');
  ok(WEATHERS.some(w => w.stat === 'storm' || w.statKey === 'storm'), 'storm-family weathers exist to force');
  ok(WEATHERS.some(w => w.name === 'Golden Hour'), 'Golden Hour weather exists to pin');
  // title rows: 8 modes fit 1280x720 without overlap
  ok(TITLE_MODE_ROWS.rowH <= TITLE_MODE_ROWS.pitch, 'title rows do not overlap');
  ok(TITLE_MODE_ROWS.top + ALL_MODES.length * TITLE_MODE_ROWS.pitch <= 668, '8 title rows end above the footer');
  ok(TITLE_MODE_ROWS.x >= 0 && TITLE_MODE_ROWS.x + TITLE_MODE_ROWS.w <= 1280, 'title rows inside the frame');
  // wiring points in main.js (startDay, forced weather/clock, tension, price,
  // stats, verdict, keys 1-8, click rows) and render.js (HUD + day-end title)
  const mainSrc = readFileSync(new URL('./game/src/main.js', import.meta.url), 'utf8');
  const renderSrc = readFileSync(new URL('./game/src/render.js', import.meta.url), 'utf8');
  for (const needle of ["G.mode === 'storm'", "G.mode === 'golden'", 'stormChaseWins', 'goldenRushWins',
    'stormCaught', 'goldenRushCaught', 'G.modeResult', '/^[1-8]$/', 'TITLE_MODE_ROWS', 'ALL_MODES']) {
    ok(mainSrc.includes(needle), `main.js wires ${needle}`);
  }
  for (const needle of ['Storm Chase', 'Golden Hour Rush', 'ALL_MODES.length} MODES', 'challenge.won']) {
    ok(renderSrc.includes(needle), `render.js wires ${needle}`);
  }
}

for (const water of WATERS) {
  const pool = fishInWater(water.id);
  eq(pool.length, 96, `${water.name} has 96 species`);
  eq(pool.filter(f => f.rarity === 4).length, 6, `${water.name} has 6 legends`);
  ok(pool.some(f => f.rarity === 4), `${water.name} has a legend`);
  ok(pool.some(f => f.rarity === 0), `${water.name} has commons`);
  ok(pool.some(f => f.depth === 0) && pool.some(f => f.depth === 3), `${water.name} spans depths`);
  ok(water.unlock >= 0, `${water.name} unlock sane`);
}
for (let i = 1; i < WATERS.length; i++) ok(WATERS[i].unlock > WATERS[i - 1].unlock, 'unlock ladder rises');

// ---- round-6 waters: distinct rules + new rule fields actually bite ----
{
  eq(new Set(WATERS.map(w => w.rule.name)).size, 12, '12 waters, 12 distinct rule names');
  ok(WATERS[8].rule.depthFocus > 0, 'Moonpool Cenote Echo Depth: depthFocus set');
  ok(WATERS[9].rule.weed > 0, 'Sargasso Drift Weed Drag: weed set');
  ok(WATERS[10].rule.fray > 1, 'Ember Vent Field Vent Heat: fray > 1');
  ok(WATERS[11].rule.rarityPrice > 0, 'The Ninth Sea Ledger Premium: rarityPrice set');
  eq(waterRule(8).depthFocus, WATERS[8].rule.depthFocus, 'waterRule exposes depthFocus');
  eq(waterRule(9).weed, WATERS[9].rule.weed, 'waterRule exposes weed');
  eq(waterRule(10).fray, WATERS[10].rule.fray, 'waterRule exposes fray');
  eq(waterRule(11).rarityPrice, WATERS[11].rule.rarityPrice, 'waterRule exposes rarityPrice');
  // depthFocus: exact-band premium is far steeper in the cenote than the pond
  const base = FISH.find(f => f.rarity === 0);
  const offBait = { ...BAITS[0], water: 99 }; // same bait mismatch in both waters
  const depthRatio = wid => {
    const fish = { ...base, water: wid, depth: 1, rarity: 0 };
    return biteRate({ weather: 'Calm', hour: 12, bait: offBait, fish, depth: 1 })
      / biteRate({ weather: 'Calm', hour: 12, bait: offBait, fish, depth: 2 });
  };
  ok(depthRatio(8) > depthRatio(0) * 1.5, `Echo Depth steepens exact-depth bite (${depthRatio(8).toFixed(2)} vs pond ${depthRatio(0).toFixed(2)})`);
  // rarityPrice: legend/common price ratio rises only in the Ninth Sea
  const rarityRatio = wid => priceFor({ ...base, water: wid, rarity: 4, price: 1000 }, base.weight, 0)
    / priceFor({ ...base, water: wid, rarity: 0, price: 1000 }, base.weight, 0);
  ok(rarityRatio(11) > 1.3 && rarityRatio(0) === 1, `Ledger Premium pays per rarity tier (${rarityRatio(11).toFixed(2)} vs pond ${rarityRatio(0).toFixed(2)})`);
  // weed + fray via stepFight: identical fights, one field changed
  const driftFish = FISH.find(f => f.water === 9 && f.rarity === 0);
  const probe = mut => {
    const f = newFight(driftFish, driftFish.weight, { rod: 5, reel: 5, line: 5 });
    f.current = 0; f.snag = 0; mut(f);
    const d0 = f.distance;
    stepFight(f, 0.1, { reel: true, give: false, lean: 0 }, () => 0.5);
    return { gained: d0 - f.distance, fray: f.fray };
  };
  const noWeed = probe(f => { f.weed = 0; f.tension = 50; });
  const weedy = probe(f => { f.weed = WATERS[9].rule.weed; f.tension = 50; });
  ok(weedy.gained < noWeed.gained, `Weed Drag slows line gain (${weedy.gained.toFixed(3)} < ${noWeed.gained.toFixed(3)})`);
  const cool = probe(f => { f.frayMul = 1; f.tension = 112; f.safeLimit = 52; });
  const vent = probe(f => { f.frayMul = WATERS[10].rule.fray; f.tension = 112; f.safeLimit = 52; });
  ok(vent.fray > cool.fray * 1.4, `Vent Heat frays faster above safe limit (${vent.fray.toFixed(2)} vs ${cool.fray.toFixed(2)})`);
  // water-master badges for the new waters exist and main.js can evaluate them
  for (const k of ['water8', 'water9', 'water10', 'water11']) {
    ok(ACHIEVEMENTS.some(a => a.spec && a.spec.k === k), `water-master spec key ${k} in achievements`);
  }
  const mainSrc = readFileSync(new URL('./game/src/main.js', import.meta.url), 'utf8');
  ok(mainSrc.includes('/^water\\d+$/.test(k)'), 'main.js specValue handles waterN keys');
  ok(mainSrc.includes('WATERS.slice(0, 8)'), 'main.js positional water badges restricted to first 8');
  ok(mainSrc.includes('mapGrid()'), 'main.js map click uses shared mapGrid geometry');
}

for (const fish of FISH) {
  ok(fish.weight > 0 && fish.price > 0, `${fish.name} weight/price positive`);
  ok(fish.rarity >= 0 && fish.rarity <= 4, `${fish.name} rarity in range`);
  ok(fish.depth >= 0 && fish.depth <= 3, `${fish.name} depth in range`);
  ok(fish.water >= 0 && fish.water < 12, `${fish.name} water in range`);
  ok(fish.note.length > 8, `${fish.name} has codex note`);
  ok(fish.strength > 0 && fish.stamina > 0 && fish.speed > 0, `${fish.name} fight stats`);
  ok(/^#[0-9a-f]{6}$/i.test(fish.body) && /^#[0-9a-f]{6}$/i.test(fish.fin), `${fish.name} colours`);
  ok(RARITY_NAMES[fish.rarity], `${fish.name} rarity named`);
}
for (const bait of BAITS) {
  ok(bait.price > 0 && bait.lure > 0, `${bait.name} priced`);
  ok(bait.water >= 0 && bait.water < 12 && bait.depth >= 0 && bait.depth <= 3, `${bait.name} matched`);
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
for (let water = 0; water < 12; water++) {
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
    const f = pickFish(rng, i % 12, BAITS[1], i % 4, 18, 'Golden Hour');
    if (f.rarity === 4) legends++;
    if (f.rarity === 0) commons++;
  }
  ok(legends < commons / 4, `legends rare (${legends} vs ${commons} commons)`);
  ok(legends > 0, 'legends possible');
}

// heaviest legends: pull is soft-capped so top tackle + charms can land them
{
  const heaviest = [...FISH].sort((a, b) => b.weight - a.weight)[0];
  const f = newFight(heaviest, heaviest.weight, { rod: RODS.length - 1, reel: REELS.length - 1, line: LINES.length - 1 }); // top shelf (60th tier at full catalogue)
  ok(f.effStrength < heaviest.strength && f.effStrength > 120, 'legend pull soft-capped but still brutal');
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
  const legend = [...FISH].filter(f => f.rarity === 4).sort((a, b) => b.weight - a.weight)[0];
  let weak = 0, strong = 0;
  for (let seed = 1; seed <= 24; seed++) {
    if (simulateFight(legend, legend.weight, starter, smartPolicy, seed).done === 'landed') weak++;
    if (simulateFight(legend, legend.weight, pro, smartPolicy, seed).done === 'landed') strong++;
  }
  ok(strong >= weak, `tackle upgrades help vs legend (${strong} vs ${weak})`);
}
// tension invariants under random input
for (let trial = 0; trial < 260; trial++) {
  const rng = makeRng(trial * 7 + 3);
  const fish = FISH[trial % FISH.length];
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
  ok(!buyBait(p, BAITS.length + 99).ok && !buyGear(p, 'hat', 1).ok, 'bad items refused');
  ok(waterUnlocked(p, 0), 'pond open');
  const rich = freshProfile(); rich.stats.careerCoins = 20000;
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
  eq(questProgress(full, COMMISSIONS.find(q => q.name === 'Full Ledger')), 1152, 'full codex counts');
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
eq(new Set(ACHIEVEMENTS.map(a => a.desc)).size, 432, 'unique achievement descriptions');
for (const ach of ACHIEVEMENTS) {
  ok(ach.desc.length >= 28, `${ach.name} desc is specific (${ach.desc.length} chars)`);
  ok(!/milestone/i.test(ach.desc), `${ach.name} desc is not generic filler`);
  ok(/[0-9]|first|Rare|Epic|Legend|Tournament|Trench|rain|storm|dawn|dusk|deep|surface|perfect|golden|surge|release/i.test(ach.desc),
    `${ach.name} desc names its condition`);
}

// ---- Deep Expedition: bands, oxygen budget, the descend/surface gamble ----
eq(EXPEDITION_BANDS.length, 12, '12 expedition bands');
for (let i = 0; i < 12; i++) {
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
  if (i > 0 && !EXPEDITION_BANDS[i].drainMul) ok(expeditionFightDrain(i) > expeditionFightDrain(i - 1), 'fight drain rises with depth (relief bands exempt)');
}
{
  // an efficient descent is winnable: one cast + one 12 s fight per band, then surface
  const exp = newExpedition();
  eq(exp.oxygen, 120, 'expedition oxygen tank');
  eq(exp.state, 'diving', 'expedition starts diving');
  for (let band = 0; band < 12; band++) {
    eq(exp.band, band, `reached band ${band}`);
    ok(expeditionOnCast(exp).ok, `cast at band ${band}`);
    eq(expeditionDrain(exp, 12, true), null, `fight at band ${band} keeps oxygen`);
    expeditionOnLand(exp, { coins: 100 + band * 50, kg: 2 });
    eq(exp.state, 'choice', 'landing offers the gamble');
    const f = expeditionForecast(exp);
    eq(f.haulCoins, exp.haulCoins, 'forecast shows haul at risk');
    if (band < 11) {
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
  eq(surface.banked, [0,1,2,3,4,5,6,7,8,9,10,11].reduce((t,b)=>t+100+b*50,0), 'whole haul banked');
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
  exp.band = 11; exp.oxygen = 20;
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
  exp.band = 5; exp.oxygen = 30;
  expeditionOnLand(exp, { coins: 300, kg: 4 });
  exp.oxygen = 5; // after any air-pocket refund: too low to descend
  const f = expeditionForecast(exp);
  ok(!f.canDescend, 'forecast blocks unaffordable descent');
  ok(!expeditionDescend(exp).ok, 'descend refused on low oxygen');
  eq(exp.band, 5, 'refused descent stays on band');
  const surface = expeditionSurface(exp);
  ok(surface.ok && surface.banked === 300, 'low-oxygen surface still banks');
  // pressure squeezes the safe tension limit
  const trenchLegend = [...FISH].filter(f => f.rarity === 4).sort((a, b) => b.weight - a.weight)[0];
  const calm = newFight(trenchLegend, trenchLegend.weight, pro);
  const deep = newFight(trenchLegend, trenchLegend.weight, pro, { pressure: EXPEDITION_BANDS[7].pressure });
  ok(deep.safeLimit < calm.safeLimit, `Trench pressure tightens safe limit (${deep.safeLimit} < ${calm.safeLimit})`);
  ok(deep.safeLimit >= 52, 'safe limit stays playable');
  // haul bonus actually multiplies value
  ok(Math.round(priceFor(trenchLegend, trenchLegend.weight, 0) * EXPEDITION_BANDS[7].haulBonus) > priceFor(trenchLegend, trenchLegend.weight, 0),
    'Trench haul bonus pays');
}

{
  // weather tension is wired into the fight: storm-family weather heats tension
  // and squeezes the safe limit; calm/mist/frost soften it; unknown weather is neutral
  ok(weatherTensionMul('Storm') > 1.04, `storm weather heats tension (${weatherTensionMul('Storm')})`);
  ok(weatherTensionMul('Mist') < 1, `mist softens tension (${weatherTensionMul('Mist')})`);
  eq(weatherTensionMul('No Such Weather'), 1, 'unknown weather is tension-neutral');
  eq(weatherTensionMul(undefined), 1, 'missing weather is tension-neutral');
  for (const w of WEATHERS) {
    const m = weatherTensionMul(w.name);
    ok(m >= 0.9 && m <= 1.2, `${w.name} tension mul in damped range (${m})`);
    ok((w.tension > 1) === (m > 1) || w.tension === 1, `${w.name} tension direction preserved`);
  }
  const anyFish = FISH.find(f => f.rarity === 2);
  const gear = { rod: 10, reel: 10, line: 10 };
  const stormFight = newFight(anyFish, anyFish.weight, gear, { weather: 'Storm' });
  const calmFight = newFight(anyFish, anyFish.weight, gear, { weather: 'Calm' });
  const mistFight = newFight(anyFish, anyFish.weight, gear, { weather: 'Mist' });
  eq(stormFight.safeLimit, calmFight.safeLimit, 'weather heats the pull, never the safe limit');
  ok(mistFight.weatherTensionMul < calmFight.weatherTensionMul, 'mist pull softer than calm');
  ok(stormFight.weatherTensionMul > calmFight.weatherTensionMul, 'storm pull hotter than calm');
  // the heaviest legend stays landable in storm weather on top tackle (smart play)
  const heaviestLegend = [...FISH].filter(f => f.rarity === 4).sort((a, b) => b.weight - a.weight)[0];
  const topGear = { rod: RODS.length - 1, reel: REELS.length - 1, line: LINES.length - 1 };
  let stormLanded = 0;
  for (let trial = 0; trial < 20; trial++) {
    const f = newFight(heaviestLegend, heaviestLegend.weight, topGear, { weather: 'Storm' });
    const rng = makeRng(7000 + trial);
    for (let t = 0; t < 180 && !f.done; t += 1 / 30) stepFight(f, 1 / 30, smartPolicy(f, t), rng);
    if (f.done === 'landed') stormLanded++;
  }
  ok(stormLanded >= 10, `heaviest legend landable in storm on top tackle (${stormLanded}/20)`);
}
{
  // Daily Zen Stillwater Breath: wider golden band, gentler pull, kinder safe limit
  const anyFish = FISH.find(f => f.rarity === 2);
  const gear = { rod: 10, reel: 10, line: 10 };
  const plain = newFight(anyFish, anyFish.weight, gear, {});
  const zen = newFight(anyFish, anyFish.weight, gear, { zen: true });
  ok(zen.goldenLo < plain.goldenLo, `zen golden band opens lower (${zen.goldenLo} < ${plain.goldenLo})`);
  ok(zen.goldenHi > plain.goldenHi, `zen golden band closes higher (${zen.goldenHi} > ${plain.goldenHi})`);
  ok(zen.waterTensionMul < plain.waterTensionMul, 'zen pull is gentler');
  ok(zen.safeLimit > plain.safeLimit, 'zen safe limit is kinder');
  ok(zen.zen === true && plain.zen === false, 'zen flag recorded on the fight');
  // zen + storm weather compose without breaking the band or the limit
  const zenStorm = newFight(anyFish, anyFish.weight, gear, { zen: true, weather: 'Storm' });
  ok(zenStorm.goldenHi > zenStorm.goldenLo && zenStorm.safeLimit >= 52, 'zen storm fight stays playable');
}

console.log(`Tideledger tests: ${passed} passed, ${failed} failed`);
if (failures.length) { console.log('First failures:\n' + failures.join('\n')); process.exit(1); }
