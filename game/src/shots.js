// Screenshot scenes (?shot=cover|shop|deep|win). Each stages a real mid-game state through the
// same state the player reaches: a hooked fish, a counted day log, the shop, the settlement.
import { FISH } from './data-fish.js';
import { newExpedition, newFight, priceFor } from './engine.js';

function seedDay(G, entries) {
  G.dayCatch = entries.map(([fishId, kg]) => ({
    fishId, kg, coins: priceFor(FISH[fishId], kg, 4), grade: 'Fine',
  }));
  G.dayKg = G.dayCatch.reduce((s, e) => s + e.kg, 0);
  G.dayCoins = G.dayCatch.reduce((s, e) => s + e.coins, 0);
  for (const e of G.dayCatch) {
    G.profile.codex[e.fishId] = { count: 2, best: e.kg };
  }
}

export function stageShot(G, name) {
  G.profile.coins = 1840;
  G.profile.day = 6;
  G.profile.stats.careerCoins = 3420;
  G.profile.gear = { rod: 3, reel: 3, line: 3 };
  G.profile.ownedGear = ['rod0', 'rod1', 'rod2', 'rod3', 'reel0', 'reel1', 'reel2', 'reel3', 'line0', 'line1', 'line2', 'line3'];
  G.profile.bait = 9;
  G.profile.baitStock = { 1: 12, 5: 8, 9: 7, 14: 6, 19: 5, 25: 4 };
  G.profile.questsDone = [0, 1, 2, 3, 4, 7, 13, 14, 15, 16, 17, 23, 26];
  G.profile.achievements = Array.from({ length: 19 }, (_, i) => i);
  G.unlockedWaters = [0, 1, 2, 3, 4, 5];
  G.mode = 'career'; G.dayTarget = 12; G.panel = null; G.message = ''; G.toasts = [];

  if (name === 'shop') {
    G.water = 4; G.hour = 10.4; G.weather = 'Calm'; G.phase = 'aim';
    seedDay(G, [[44, 0.9], [46, 1.0], [48, 0.6], [49, 4.1], [45, 2.5]]);
    for (let id = 0; id < 34; id++) G.profile.codex[id] = { count: 2, best: 1.5 };
    G.profile.bestDay = 812;
    G.panel = 'shop'; G.shopTab = 0; G.selection = 4;
    G.spawnShadows();
    return;
  }
  if (name === 'deep') {
    // Deep Expedition at the Trench floor: oxygen low, haul at risk, legend on the line.
    G.mode = 'expedition'; G.water = 7; G.hour = 21; G.weather = 'Calm'; G.phase = 'fight';
    G.unlockedWaters = [0, 1, 2, 3, 4, 5, 6, 7];
    G.profile.bait = 25;
    seedDay(G, [[77, 0.3], [78, 0.8], [79, 5.1], [81, 26.0], [82, 34.0], [84, 0.5], [86, 0.6], [80, 3.2]]);
    G.expedition = newExpedition();
    Object.assign(G.expedition, {
      band: 7, oxygen: 34, state: 'diving', haulCoins: G.dayCoins, haulKg: G.dayKg,
      haulCount: G.dayCatch.length, deepestBand: 7, casts: 11, landed: 8,
    });
    const fish = FISH[87];
    G.fight = newFight(fish, 48.6, G.profile.gear, { pressure: 7 });
    G.fight.tension = 66; G.fight.distance = 31; G.fight.golden = 6.4; G.fight.counters = 5;
    G.fight.tell = 1;
    G.hookPos = { x: 640, y: 330 }; G.lurePos = G.hookPos; G.leap = 0.5;
    G.spawnShadows();
    return;
  }
  if (name === 'win') {
    G.water = 3; G.hour = 19.6; G.weather = 'Golden Hour'; G.phase = 'dayEnd';
    G.profile.day = 12; G.profile.stats.careerCoins = 6240; G.profile.coins = 2310;
    seedDay(G, [[33, 2.3], [35, 12.9], [36, 4.9], [38, 1.8], [41, 6.4], [40, 2.9]]);
    G.seasonResult = { won: true };
    G.spawnShadows();
    return;
  }
  if (name === 'achievements') { // QA scene, not in the dossier four
    G.water = 0; G.hour = 10; G.weather = 'Calm'; G.phase = 'aim';
    seedDay(G, [[1, 3.1], [6, 4.9]]);
    G.panel = 'achievements'; G.selection = 31;
    G.spawnShadows();
    return;
  }
  if (name === 'choice') { // QA scene: the expedition gamble panel
    G.mode = 'expedition'; G.water = 4; G.hour = 13; G.weather = 'Calm';
    G.phase = 'expeditionChoice';
    seedDay(G, [[44, 0.9], [46, 1.0], [49, 4.1], [45, 2.5]]);
    G.expedition = newExpedition();
    Object.assign(G.expedition, {
      band: 4, oxygen: 58, state: 'choice', haulCoins: G.dayCoins, haulKg: G.dayKg,
      haulCount: G.dayCatch.length, deepestBand: 4, casts: 6, landed: 4,
    });
    G.spawnShadows();
    return;
  }
  // cover: golden hour on the pond, a legend on the line, seven counted in the log
  G.water = 0; G.hour = 18.25; G.weather = 'Golden Hour'; G.phase = 'fight';
  seedDay(G, [[1, 3.1], [2, 0.8], [6, 4.9], [3, 2.2], [9, 0.5], [7, 3.4], [4, 4.2]]);
  const fish = FISH[8]; // Old Mossback, the pond legend
  G.fight = newFight(fish, 12.8, G.profile.gear);
  G.fight.tension = 61; G.fight.distance = 18; G.fight.golden = 5.2; G.fight.counters = 4;
  G.hookPos = { x: 660, y: 332 }; G.lurePos = G.hookPos; G.leap = 0.55;
  G.message = '';
  G.spawnShadows();
}
