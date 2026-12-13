// Tideledger — read the water, land the legend.
// 88 fish, 8 waters, 28 baits, 18 tackle upgrades, 40 commissions, 36 achievements, 4 modes.
import { FISH, RARITY_NAMES, fishInWater } from './data-fish.js';
import { ACHIEVEMENTS, BAITS, EXPEDITION_BANDS, MODES, RIVALS, WATERS, WEATHERS } from './data-world.js';
import {
  biteRate, buyBait, buyGear, checkQuests, clamp, expeditionDescend, expeditionDrain,
  expeditionOnCast, expeditionOnLand, expeditionStay, expeditionSurface, freshProfile,
  gradeFor, makeRng, newExpedition, newFight, parseProfile, pickFish, priceFor, rollWeight,
  seedFromText, serializeProfile, stepFight, tournamentScore, waterUnlocked,
} from './engine.js';
import { SURFACE_Y, drawGame } from './render.js';
import { initSound, sfx } from './sound.js';
import { stageShot } from './shots.js';

const SAVE_KEY = 'tideledger-v1';
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = 1280; canvas.height = 720;
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = params.get('seed') ? Number(params.get('seed')) : (Date.now() % 100000000);
const rng = makeRng(seed);

function loadProfile() {
  try { return parseProfile(localStorage.getItem(SAVE_KEY)) || freshProfile(); }
  catch { return freshProfile(); }
}

const G = {
  profile: loadProfile(), mode: 'career', water: 0, weather: 'Calm', hour: 7.2,
  phase: 'title', panel: null, shopTab: 0, selection: 0, time: 0,
  aimAngle: 0.72, aimPower: 0.45, charging: false, chargeDir: 1, depth: 1,
  cast: null, lurePos: null, hookPos: null, shadows: [], ripples: [], particles: [],
  fight: null, leap: 0, lean: 0, biteWindow: 0, biteFish: null, waitTime: 0, castTime: 0,
  dayCatch: [], dayKg: 0, dayCoins: 0, dayTarget: 12, catchCard: null,
  message: '', messageTimer: 0, toasts: [], toastTimers: [],
  rivals: RIVALS.map(r => ({ ...r, score: 0 })), tourneyScore: 0, tourneyPlace: 8,
  timeLeft: 300, expedition: null, expeditionResult: null, seasonResult: null, rodTip: { x: 430, y: 210 },
  unlockedWaters: [0], weatherTimer: 80, lastCatchAt: -99, comboCount: 0, reelSoundTimer: 0,
  spawnShadows,
};
G.mode = G.profile.mode || 'career';
G.water = G.profile.water || 0;
refreshUnlocks();

function refreshUnlocks() {
  G.unlockedWaters = WATERS.filter(w => waterUnlocked(G.profile, w.id)).map(w => w.id);
  if (!G.unlockedWaters.includes(G.water)) G.water = 0;
}
function save() {
  G.profile.mode = G.mode; G.profile.water = G.water;
  try { localStorage.setItem(SAVE_KEY, serializeProfile(G.profile)); } catch { /* private mode */ }
}
function say(message, seconds = 2.6) { G.message = message; G.messageTimer = seconds; statusEl.textContent = message; }
function toast(message) {
  G.toasts.push(message); G.toastTimers.push(4.2);
  if (G.toasts.length > 3) { G.toasts.shift(); G.toastTimers.shift(); }
}
function burst(x, y, color, n = 18, speed = 130) {
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2, v = speed * (0.3 + rng() * 0.9);
    G.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, r: 2 + rng() * 3.4, life: 0.9, color });
  }
}
function ripple(x, big = false) { G.ripples.push({ x, r: big ? 26 : 12, life: 0.85 }); }

function spawnShadows() {
  const pool = fishInWater(G.water);
  G.shadows = [];
  for (let i = 0; i < 9; i++) {
    const fish = pool[Math.floor(rng() * pool.length)];
    G.shadows.push({
      fishId: fish.id, x: 360 + rng() * 620, y: SURFACE_Y + 52 + fish.depth * 72 + rng() * 42,
      dir: rng() < 0.5 ? -1 : 1, len: clamp(52 + fish.weight * 4, 54, 122),
      speed: 14 + fish.speed * 16, state: 'wander', interest: 0,
    });
  }
}

function pickWeather() {
  const bias = WATERS[G.water].weatherBias;
  const roll = rng();
  if (G.hour > 17 && G.hour < 19.4 && roll < 0.55) return 'Golden Hour';
  if (roll < 0.42) return bias;
  return WEATHERS[Math.floor(rng() * 5)].name;
}

function startDay() {
  G.dayCatch = []; G.dayKg = 0; G.dayCoins = 0; G.catchCard = null; G.fight = null;
  G.seasonResult = null; G.tourneyScore = 0; G.comboCount = 0;
  G.rivals = RIVALS.map(r => ({ ...r, score: 0 }));
  if (G.mode === 'tournament') { G.hour = 9; G.timeLeft = 300; G.dayTarget = 10; }
  else if (G.mode === 'expedition') { G.hour = 6.5; G.dayTarget = 8; G.expedition = newExpedition(); G.expeditionResult = null; G.water = 0; }
  else if (G.mode === 'zen') {
    const today = new Date().toISOString().slice(0, 10);
    G.hour = 7; G.dayTarget = 12; G.weather = WEATHERS[seedFromText(today) % 3].name;
  } else { G.hour = 6; G.dayTarget = 12; }
  if (G.mode !== 'zen') G.weather = pickWeather();
  G.phase = 'aim'; G.panel = null;
  spawnShadows();
  say(`${WATERS[G.water].name} — ${G.weather}. Cast when ready.`, 3.2);
  save();
}

function endDay(reason) {
  G.phase = 'dayEnd'; G.fight = null; G.panel = null;
  const p = G.profile;
  p.bestDay = Math.max(p.bestDay, G.dayCoins);
  if (G.mode === 'tournament') {
    const board = [...G.rivals.map(r => r.score), G.tourneyScore].sort((a, b) => b - a);
    G.tourneyPlace = board.indexOf(G.tourneyScore) + 1;
    if (G.tourneyPlace === 1) { p.stats.tournamentsWon++; p.coins += 300; toast('Tournament champion! +300 coins'); sfx.win(); }
    if (G.tourneyPlace <= 3) p.stats.podiums++;
  }
  if (G.mode === 'career') {
    if (p.day >= 12 || p.stats.careerCoins >= 6000) {
      G.seasonResult = { won: p.stats.careerCoins >= 6000 };
      p.seasonWon = G.seasonResult.won;
      if (G.seasonResult.won) sfx.win();
    }
  }
  if (G.mode === 'expedition' && G.expeditionResult && G.expeditionResult.won) sfx.win();
  awardAchievements(); checkQuestsAndToast(); save();
  say(reason || 'The day is counted in the ledger.', 3.4);
}

function checkQuestsAndToast() {
  for (const q of checkQuests(G.profile)) {
    toast(`Commission done: ${q.name} +${q.reward} coins`);
    sfx.quest();
  }
}
function awardAchievements() {
  const p = G.profile, s = p.stats, codexCount = Object.keys(p.codex).length;
  const conditions = [
    (s.casts || 0) >= 1, s.caught >= 1, codexCount >= 10, codexCount >= 50, s.caught >= 100,
    Object.keys(p.codex).some(id => FISH[id].rarity >= 2), Object.keys(p.codex).some(id => FISH[id].rarity >= 3),
    Object.keys(p.codex).some(id => FISH[id].rarity >= 4), s.perfect >= 1, s.golden >= 20,
    s.counters >= 10, s.bestStreak >= 6, s.rain >= 1, s.storm >= 1, s.dawn >= 1, s.dusk >= 1,
    s.deep >= 1, s.surface >= 1,
    ...WATERS.map(w => fishInWater(w.id).filter(f => p.codex[f.id]).length >= 6),
    p.ownedGear.length >= 6, p.baitsUsed.length >= 8, p.coins >= 2000, p.ownedGear.length >= 12,
    s.tournamentsWon >= 1, (s.expeditionWins || 0) >= 1, (s.zenCaught || 0) >= 5, s.released >= 5,
    s.big >= 30, codexCount >= 88,
  ];
  conditions.forEach((met, i) => {
    if (met && ACHIEVEMENTS[i] && !p.achievements.includes(i)) {
      p.achievements.push(i); toast(`Achievement: ${ACHIEVEMENTS[i].name}`);
    }
  });
}

function doCast() {
  const bait = BAITS[G.profile.bait];
  if ((G.profile.baitStock[bait.id] || 0) <= 0) {
    say(`Out of ${bait.name}! Press S for the shop or B for another bait.`, 3);
    G.charging = false; return;
  }
  G.profile.baitStock[bait.id]--;
  if (!G.profile.baitsUsed.includes(bait.id)) G.profile.baitsUsed.push(bait.id);
  const tip = G.rodTip;
  const speed = (300 + G.aimPower * 620) * (0.85 + G.profile.gear.rod * 0.07);
  G.cast = { x: tip.x, y: tip.y, vx: Math.cos(G.aimAngle) * speed, vy: -Math.sin(G.aimAngle) * speed };
  G.lurePos = { x: tip.x, y: tip.y };
  G.phase = 'cast'; G.charging = false; G.castTime = 0;
  G.profile.stats.casts = (G.profile.stats.casts || 0) + 1;
  awardAchievements();
  sfx.cast(); save();
  if (G.mode === 'expedition' && G.expedition) {
    const cast = expeditionOnCast(G.expedition);
    if (cast.event === 'lost') { expeditionLostNow(); return; }
    say(`Cast at ${EXPEDITION_BANDS[G.expedition.band].depthM} m — oxygen ${Math.ceil(G.expedition.oxygen)}/${G.expedition.maxOxygen}.`, 2.2);
  }
}

function landLure() {
  G.phase = 'wait'; G.waitTime = 0;
  G.lurePos.y = SURFACE_Y + 34 + G.depth * 74;
  ripple(G.lurePos.x, true); burst(G.lurePos.x, SURFACE_Y, '#e8fbff', 14, 90);
  sfx.splash();
  say('Work the lure. Watch the shadows decide.', 2.2);
}

function startBite(fish) {
  G.biteFish = fish; G.phase = 'bite'; G.biteWindow = 1;
  ripple(G.lurePos.x, true); sfx.bite();
}
function hookFish(perfect) {
  const fish = G.biteFish || pickFish(rng, G.water, BAITS[G.profile.bait], G.depth, G.hour, G.weather);
  const kg = rollWeight(rng, fish);
  G.fight = newFight(fish, kg, G.profile.gear,
    G.mode === 'expedition' && G.expedition ? { pressure: EXPEDITION_BANDS[G.expedition.band].pressure } : {});
  if (perfect) { G.fight.stamina *= 0.72; G.profile.stats.perfect++; }
  G.hookPos = { x: G.lurePos.x, y: SURFACE_Y + 12 };
  G.leap = 0.0001; G.phase = 'fight';
  burst(G.hookPos.x, SURFACE_Y, '#ffffff', 26, 170);
  sfx.hook(perfect); sfx.splash(true);
  say(perfect ? `PERFECT HOOK! ${fish.name} on the line!` : `${fish.name} on the line — keep it golden!`, 2.8);
}
function loseFish(kind) {
  const name = G.fight ? G.fight.fish.name : 'The fish';
  G.fight = null; G.phase = 'aim'; G.lurePos = null; G.hookPos = null;
  G.profile.stats.streak = 0;
  if (kind === 'snapped') { say(`SNAP! The line gave out — ${name} keeps the lure.`, 3.2); sfx.snap(); }
  else if (kind === 'spooled') { say(`Spooled! ${name} took every metre of line.`, 3.2); sfx.escape(); }
  else { say(`Slack line — ${name} shook the hook free.`, 3.2); sfx.escape(); }
  spawnShadows(); save();
}
function landFish() {
  const f = G.fight;
  const bonus = G.mode === 'expedition' && G.expedition ? EXPEDITION_BANDS[G.expedition.band].haulBonus : 1;
  const coins = Math.round(priceFor(f.fish, f.kg, f.golden) * bonus);
  G.catchCard = {
    fishId: f.fish.id, kg: f.kg, coins, bonus, grade: gradeFor(f.fish, f.kg),
    isNew: !G.profile.codex[f.fish.id], golden: f.golden, counters: f.counters, wait: G.waitTime,
  };
  G.phase = 'landed'; G.leap = 0;
  burst(640, 300, '#ffd94f', 30, 190);
  sfx.catchFish(f.fish.rarity);
}
function resolveCatch(keep) {
  const entry = G.catchCard; if (!entry) return;
  const fish = FISH[entry.fishId], p = G.profile, s = p.stats;
  const codex = p.codex[fish.id] || { count: 0, best: 0 };
  codex.count++; codex.best = Math.max(codex.best, entry.kg);
  p.codex[fish.id] = codex;
  s.caught++; s.streak++; s.bestStreak = Math.max(s.bestStreak, s.streak);
  s.golden += entry.golden; s.counters += entry.counters;
  s.big = Math.max(s.big, entry.kg);
  if (G.hour < 9) s.dawn++; if (G.hour > 17) s.dusk++;
  if (G.weather === 'Rain') s.rain++; if (G.weather === 'Storm') s.storm++;
  if (fish.depth === 3) s.deep++; if (fish.depth === 0) s.surface++;
  if (!s.waters.includes(G.water)) s.waters.push(G.water);
  if (G.water === 7) s.abyss = 1;
  if (entry.wait >= 60) s.patient = 1;
  const now = G.time;
  G.comboCount = now - G.lastCatchAt <= 90 ? G.comboCount + 1 : 1;
  G.lastCatchAt = now; s.combo = Math.max(s.combo || 0, G.comboCount);
  if (G.mode === 'zen') s.zenCaught = (s.zenCaught || 0) + 1;
  if (keep) {
    G.dayCatch.push(entry); G.dayKg += entry.kg; G.dayCoins += entry.coins;
    if (G.mode === 'expedition' && G.expedition) {
      // Haul is NOT banked yet: it rides in the hold, at risk, until you surface.
      expeditionOnLand(G.expedition, entry);
      sfx.coin();
      say(`${fish.name} in the hold: ${entry.coins} coins at risk. Haul ${G.dayCoins} — descend or surface?`, 3.2);
    } else {
      p.coins += entry.coins; s.sold++; s.soldCoins += entry.coins;
      if (G.mode === 'career') s.careerCoins += entry.coins;
      if (G.mode === 'tournament') G.tourneyScore = tournamentScore(G.dayCatch.map(e => ({ kg: e.kg, fish: FISH[e.fishId] })));
      sfx.coin();
      say(`${fish.name} counted: ${entry.kg.toFixed(1)} kg, ${entry.coins} coins. Day worth ${G.dayCoins}.`, 3);
    }
  } else {
    s.released++; if (entry.kg > 10) s.releaseBig = 1;
    const karma = Math.round(entry.coins * 0.25);
    p.coins += karma;
    say(`${fish.name} released. Codex credited, +${karma} karma coins.`, 3);
  }
  G.catchCard = null; G.fight = null; G.hookPos = null; G.lurePos = null;
  refreshUnlocks(); awardAchievements(); checkQuestsAndToast(); save();
  if (G.mode === 'expedition' && keep) { G.phase = 'expeditionChoice'; spawnShadows(); return; }
  if (G.mode !== 'expedition' && G.mode !== 'zen' && G.dayCatch.length >= G.dayTarget) { endDay('Basket full — the day is counted.'); return; }
  G.phase = 'aim'; spawnShadows();
}

function expeditionSurfaceNow(reason) {
  const exp = G.expedition; if (!exp) return;
  const result = expeditionSurface(exp);
  if (!result.ok) { expeditionLostNow(); return; }
  const p = G.profile, s = p.stats;
  p.coins += result.banked; s.sold += exp.haulCount; s.soldCoins += result.banked;
  s.expeditionBestHaul = Math.max(s.expeditionBestHaul || 0, result.banked);
  if (result.won) s.expeditionWins = (s.expeditionWins || 0) + 1;
  G.expeditionResult = { won: result.won, banked: result.banked, lost: false,
    deepestBand: exp.deepestBand, haulCount: exp.haulCount, oxygenLeft: Math.ceil(exp.oxygen) };
  endDay(reason || (result.won
    ? 'You surfaced with a Trench catch aboard. Expedition complete!'
    : `Surfaced with the haul banked — the Trench is still down there.`));
}
function expeditionLostNow() {
  const exp = G.expedition; if (!exp) return;
  const lostCoins = exp.lostCoins || G.dayCoins;
  G.profile.stats.expeditionLost = (G.profile.stats.expeditionLost || 0) + 1;
  G.expeditionResult = { won: false, banked: 0, lost: true, lostCoins,
    deepestBand: exp.deepestBand, haulCount: exp.haulCount, oxygenLeft: 0 };
  sfx.snap();
  endDay(`Oxygen spent at ${EXPEDITION_BANDS[exp.band].depthM} m — emergency ascent, haul lost.`);
}
function expeditionDescendNow() {
  const exp = G.expedition; if (!exp) return;
  const result = expeditionDescend(exp);
  if (!result.ok) { say(`Cannot descend: ${result.why}. Surface (U) or fish on (F).`, 3); sfx.escape(); return; }
  G.water = exp.band; G.weather = pickWeather(); G.phase = 'aim'; spawnShadows();
  const band = EXPEDITION_BANDS[exp.band];
  toast(`Band ${exp.band + 1}/8 — ${WATERS[G.water].name}, ${band.depthM} m, pressure x${band.pressure}`);
  say(`Descended to ${band.depthM} m. Haul bonus x${band.haulBonus}, oxygen ${Math.ceil(exp.oxygen)}.`, 3);
  sfx.splash(true); save();
}

const keys = {};
let mouseDown = false, mouseX = 800, mouseY = 220;

function update(dt) {
  G.time += dt;
  if (G.messageTimer > 0) { G.messageTimer -= dt; if (G.messageTimer <= 0) G.message = ''; }
  G.toastTimers = G.toastTimers.map(t => t - dt);
  while (G.toastTimers.length && G.toastTimers[0] <= 0) { G.toastTimers.shift(); G.toasts.shift(); }
  for (const r of G.ripples) { r.r += dt * 46; r.life -= dt; }
  G.ripples = G.ripples.filter(r => r.life > 0);
  for (const p of G.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.life -= dt; }
  G.particles = G.particles.filter(p => p.life > 0);
  if (G.panel || G.phase === 'title' || G.phase === 'dayEnd' || G.phase === 'landed' || G.phase === 'expeditionChoice') return;

  // clock + weather + rivals
  if (G.mode === 'tournament') {
    G.timeLeft -= dt;
    for (const rival of G.rivals) {
      if (rng() < dt * 0.055 * rival.skill) rival.score += 8 + rng() * 46 * rival.skill;
    }
    if (G.timeLeft <= 0) { endDay('Tournament clock! Final scores in the ledger.'); return; }
  } else if (G.mode === 'zen') {
    G.hour += dt * 14 / 1500; if (G.hour >= 20) G.hour = 6;
  } else {
    G.hour += dt * 14 / 480;
    if (G.hour >= 20) {
      G.hour = 20;
      if (G.mode === 'expedition' && G.expedition) expeditionSurfaceNow('Night falls — you surface and bank the haul.');
      else endDay('Night falls — rods down, ledger open.');
      return;
    }
  }
  G.weatherTimer -= dt;
  if (G.weatherTimer <= 0) { G.weatherTimer = 75 + rng() * 60; G.weather = pickWeather(); toast(`Weather turns: ${G.weather}`); }

  // shadows
  for (const s of G.shadows) {
    const fish = FISH[s.fishId];
    if (G.phase === 'wait' && G.lurePos) {
      const bait = BAITS[G.profile.bait];
      const rate = biteRate({ weather: G.weather, hour: G.hour, bait, fish, depth: G.depth });
      const dx = G.lurePos.x - s.x, dy = G.lurePos.y - s.y;
      if (Math.abs(dx) < 330 && rate > 0.05) {
        s.state = Math.abs(dx) < 90 ? 'inspect' : 'approach';
        s.x += clamp(dx, -1, 1) * s.speed * (0.7 + rate * 2.4) * dt;
        s.y += clamp(dy, -1, 1) * 26 * dt;
        s.dir = dx >= 0 ? 1 : -1;
        s.interest += rate * dt * (Math.abs(dx) < 110 ? 2.6 : 0.7);
        if (s.interest > 1.15 && rng() < dt * (0.5 + rate * 3)) { startBite(fish); break; }
      } else { s.state = 'wander'; s.interest = Math.max(0, s.interest - dt * 0.2); }
    }
    if (s.state === 'wander') {
      s.x += s.dir * s.speed * dt;
      s.y += Math.sin(G.time * 1.4 + s.fishId) * 7 * dt;
      if (s.x > 980) s.dir = -1;
      if (s.x < 330) s.dir = 1;
      s.y = clamp(s.y, SURFACE_Y + 36, 640);
    }
  }

  if (G.phase === 'aim') {
    const tip = G.rodTip;
    G.aimAngle = clamp(Math.atan2(tip.y - mouseY + 120, Math.max(60, mouseX - tip.x)), 0.28, 1.25);
    if (G.charging) {
      G.aimPower += G.chargeDir * dt * 1.15;
      if (G.aimPower >= 1) { G.aimPower = 1; G.chargeDir = -1; }
      if (G.aimPower <= 0.08) { G.aimPower = 0.08; G.chargeDir = 1; }
    }
  } else if (G.phase === 'cast' && G.cast) {
    G.castTime += dt;
    G.cast.vy += 620 * dt;
    G.cast.x += G.cast.vx * dt; G.cast.y += G.cast.vy * dt;
    G.lurePos = { x: clamp(G.cast.x, 330, 985), y: G.cast.y };
    if (G.cast.y >= SURFACE_Y && G.cast.vy > 0) landLure();
    if (G.castTime > 4) landLure();
  } else if (G.phase === 'wait' && G.lurePos) {
    G.waitTime += dt;
    if (G.mode === 'expedition' && G.expedition && expeditionDrain(G.expedition, dt, false) === 'lost') { expeditionLostNow(); return; }
    if (keys['w'] || keys['arrowup']) G.depth = clamp(G.depth - dt * 1.6, 0, 3);
    if (keys['s'] || keys['arrowdown']) { /* S is shop; depth down is ArrowDown only in water */ }
    G.lurePos.y += ((SURFACE_Y + 34 + G.depth * 74) - G.lurePos.y) * Math.min(1, dt * 4);
    G.lurePos.x += Math.sin(G.time * 0.9) * 4 * dt;
    if (rng() < dt * 0.4) ripple(G.lurePos.x);
    // a patient backup bite so no cast is ever dead
    if (G.waitTime > 26 && rng() < dt * 0.25) {
      startBite(pickFish(rng, G.water, BAITS[G.profile.bait], Math.round(G.depth), G.hour, G.weather));
    }
  } else if (G.phase === 'bite') {
    if (G.mode === 'expedition' && G.expedition && expeditionDrain(G.expedition, dt, false) === 'lost') { expeditionLostNow(); return; }
    G.biteWindow -= dt / 1.15;
    if (G.biteWindow <= 0) {
      G.phase = 'wait'; G.waitTime = 0;
      for (const s of G.shadows) s.interest = 0;
      say('Too slow — it spat the bait and told the others.', 2.6); sfx.escape();
    }
  } else if (G.phase === 'fight' && G.fight) {
    const lean = (keys['a'] || keys['arrowleft'] ? -1 : 0) + (keys['d'] || keys['arrowright'] ? 1 : 0);
    G.lean += (lean - G.lean) * Math.min(1, dt * 9);
    const reel = mouseDown || keys[' '];
    if (G.mode === 'expedition' && G.expedition && expeditionDrain(G.expedition, dt, true) === 'lost') { expeditionLostNow(); return; }
    stepFight(G.fight, dt, { reel, give: keys['shift'], lean }, rng);
    const f = G.fight;
    const targetX = clamp(300 + f.distance * 7.4, 360, 965);
    G.hookPos.x += (targetX - G.hookPos.x) * Math.min(1, dt * 3.2);
    G.hookPos.y = SURFACE_Y + 14 + Math.sin(G.time * 5.2) * 7;
    if (G.leap > 0) { G.leap += dt / 0.85; if (G.leap >= 1) { G.leap = rng() < 0.4 ? 0.0001 : 0; ripple(G.hookPos.x, true); sfx.splash(true); } }
    else if (rng() < dt * 0.34) G.leap = 0.0001;
    if (reel) {
      G.reelSoundTimer -= dt;
      if (G.reelSoundTimer <= 0) { G.reelSoundTimer = 0.09; sfx.reelClick(); }
    }
    if (f.tension > f.safeLimit && rng() < dt * 3) sfx.creak();
    if (rng() < dt * 2.2) ripple(G.hookPos.x);
    if (f.done === 'landed') landFish();
    else if (f.done) loseFish(f.done);
  }
  if (G.phase !== 'fight') G.lean *= Math.max(0, 1 - dt * 5);
}

function cycleBait() {
  const stocked = BAITS.filter(b => (G.profile.baitStock[b.id] || 0) > 0);
  if (!stocked.length) { say('No bait at all — the shop (S) sells 28 kinds.', 3); return; }
  const idx = stocked.findIndex(b => b.id === G.profile.bait);
  const next = stocked[(idx + 1) % stocked.length];
  G.profile.bait = next.id;
  say(`Bait: ${next.name} x${G.profile.baitStock[next.id]} (${WATERS[next.water].name}, depth ${next.depth})`, 2.4);
  sfx.ui(); save();
}

function shopAction() {
  const kinds = ['rod', 'reel', 'line', 'bait'];
  const kind = kinds[G.shopTab];
  if (kind === 'bait') {
    const bait = BAITS[G.selection];
    const result = buyBait(G.profile, bait.id, 5);
    if (result.ok) { G.profile.bait = bait.id; say(`Bought 5 ${bait.name} for ${result.cost} coins.`, 2.4); sfx.buy(); }
    else say(`Cannot afford ${bait.name} yet.`, 2.2);
  } else {
    const result = buyGear(G.profile, kind, G.selection);
    if (result.ok) { say(result.bought ? 'Bought and equipped. Feel the difference.' : 'Equipped.', 2.4); sfx.buy(); }
    else say('Cannot afford that yet — the Day Log will get you there.', 2.4);
  }
  refreshUnlocks(); awardAchievements(); checkQuestsAndToast(); save();
}

function handleKey(key) {
  initSound();
  if (G.phase === 'title' && !G.panel) {
    if (['1', '2', '3', '4'].includes(key)) { G.mode = MODES[Number(key) - 1].id; sfx.ui(); }
    else if (key === 'enter' || key === ' ') startDay();
    else if (key === 'h') G.panel = 'help';
    return;
  }
  if (G.panel === 'pause') {
    if (key === 'p' || key === 'escape') G.panel = null;
    else if (key === 'r') startDay();
    else if (key === 'q') { G.panel = null; G.phase = 'title'; }
    return;
  }
  if (G.panel) {
    if (key === 'escape' || (G.panel === 'help' && key === 'h')) { G.panel = null; return; }
    const cols = G.panel === 'codex' ? 6 : G.panel === 'map' ? 4 :
      G.panel === 'achievements' ? 3 : G.panel === 'shop' && G.shopTab === 3 ? 7 : 2;
    const max = G.panel === 'shop' ? (G.shopTab === 3 ? BAITS.length : 6) :
      G.panel === 'codex' ? FISH.length : G.panel === 'map' ? WATERS.length :
      G.panel === 'achievements' ? ACHIEVEMENTS.length : 40;
    if (key === 'arrowright' || key === 'd') G.selection = Math.min(max - 1, G.selection + 1);
    if (key === 'arrowleft' || key === 'a') G.selection = Math.max(0, G.selection - 1);
    if (key === 'arrowdown') G.selection = Math.min(max - 1, G.selection + cols);
    if (key === 'arrowup') G.selection = Math.max(0, G.selection - cols);
    if (G.panel === 'shop' && key === 'tab') { G.shopTab = (G.shopTab + 1) % 4; G.selection = 0; }
    if (key === 'enter' || key === ' ') {
      if (G.panel === 'shop') shopAction();
      else if (G.panel === 'map') {
        if (G.unlockedWaters.includes(G.selection)) {
          G.water = G.selection; G.panel = null; G.weather = pickWeather(); spawnShadows();
          say(`Now fishing ${WATERS[G.water].name}.`, 2.6); save();
        } else say(`${WATERS[G.selection].name} unlocks at ${WATERS[G.selection].unlock} career coins.`, 2.8);
      }
    }
    return;
  }
  if (G.phase === 'dayEnd') {
    if (key === 'enter' || key === ' ') {
      if (G.seasonResult) { G.profile.day = 1; G.profile.stats.careerCoins = 0; G.seasonResult = null; }
      else if (G.mode === 'career') G.profile.day++;
      startDay();
    } else if (key === 's') { G.panel = 'shop'; G.selection = 0; }
    else if (key === 'm') { G.panel = 'map'; G.selection = G.water; }
    else if (key === 'escape') G.phase = 'title';
    return;
  }
  if (G.phase === 'landed') {
    if (key === 'k' || key === 'enter' || key === ' ') resolveCatch(true);
    else if (key === 'x') resolveCatch(false);
    return;
  }
  if (G.phase === 'expeditionChoice') {
    if (key === 'd' || key === 'enter') expeditionDescendNow();
    else if (key === 'f' || key === ' ') { expeditionStay(G.expedition); G.phase = 'aim'; say('Fishing on at this band. U surfaces, N descends.', 2.4); }
    else if (key === 'u') expeditionSurfaceNow();
    return;
  }
  if (G.mode === 'expedition' && G.phase === 'aim' && key === 'u') { expeditionSurfaceNow(); return; }
  if (G.mode === 'expedition' && G.phase === 'aim' && key === 'n') { expeditionDescendNow(); return; }
  if (key === 'p') { G.panel = 'pause'; return; }
  if (key === 'h') { G.panel = 'help'; return; }
  if (key === 's' && G.phase !== 'wait') { G.panel = 'shop'; G.selection = 0; return; }
  if (key === 'c') { G.panel = 'codex'; G.selection = 0; return; }
  if (key === 'm') { G.panel = 'map'; G.selection = G.water; return; }
  if (key === 'q') { G.panel = 'quests'; G.selection = 0; return; }
  if (key === 'v') { G.panel = 'achievements'; G.selection = 0; return; }
  if (key === 'f') { if (document.fullscreenElement) document.exitFullscreen(); else canvas.requestFullscreen?.(); return; }
  if (key === 'b') { cycleBait(); return; }
  if (['1', '2', '3', '4'].includes(key)) { G.depth = Number(key) - 1; say(`Lure depth: ${['Surface', 'Shallows', 'Midwater', 'Deep'][G.depth]}`, 1.6); return; }
  if (key === 'r') {
    if (G.phase === 'wait' || G.phase === 'bite') { G.phase = 'aim'; G.lurePos = null; say('Reeled in. Cast again.', 1.8); }
    return;
  }
  if (key === ' ') {
    if (G.phase === 'aim' && !G.charging) { G.charging = true; G.aimPower = 0.08; G.chargeDir = 1; }
    else if (G.phase === 'bite') {
      const perfect = Math.abs(G.biteWindow - 0.32) < 0.17;
      hookFish(perfect);
    } else if (G.phase === 'wait') {
      for (const s of G.shadows) if (s.state !== 'wander') s.interest += 0.16;
      ripple(G.lurePos.x); sfx.ui();
    }
  }
}
function handleKeyUp(key) {
  if (key === ' ' && G.phase === 'aim' && G.charging && !G.panel) doCast();
}

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'tab'].includes(key)) e.preventDefault();
  if (!keys[key]) handleKey(key);
  keys[key] = true; keys['shift'] = e.shiftKey;
});
window.addEventListener('keyup', (e) => {
  const key = e.key.toLowerCase();
  keys[key] = false; keys['shift'] = e.shiftKey;
  handleKeyUp(key);
});
function canvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  return { x: (e.clientX - rect.left) / rect.width * 1280, y: (e.clientY - rect.top) / rect.height * 720 };
}
canvas.addEventListener('pointermove', (e) => { const p = canvasPos(e); mouseX = p.x; mouseY = p.y; });
canvas.addEventListener('pointerdown', (e) => {
  initSound();
  const p = canvasPos(e); mouseX = p.x; mouseY = p.y; mouseDown = true;
  if (G.phase === 'title' && !G.panel) {
    const row = Math.floor((p.y - 332) / 56);
    if (p.x > 370 && p.x < 910 && row >= 0 && row < 4) { G.mode = MODES[row].id; startDay(); }
    else startDay();
    return;
  }
  if (G.panel === 'map') {
    const col = Math.floor((p.x - 166) / 248), row = Math.floor((p.y - 206) / 196);
    if (col >= 0 && col < 4 && row >= 0 && row < 2) { G.selection = row * 4 + col; handleKey('enter'); }
    return;
  }
  if (G.panel) return;
  if (G.phase === 'expeditionChoice') {
    if (p.y > 470 && p.y < 524) {
      if (p.x > 330 && p.x < 520) expeditionDescendNow();
      else if (p.x > 545 && p.x < 735) { expeditionStay(G.expedition); G.phase = 'aim'; }
      else if (p.x > 760 && p.x < 950) expeditionSurfaceNow();
    }
    return;
  }
  if (G.phase === 'landed') { resolveCatch(true); return; }
  if (G.phase === 'dayEnd') { handleKey('enter'); return; }
  if (G.phase === 'bite') { hookFish(Math.abs(G.biteWindow - 0.32) < 0.17); return; }
  if (G.phase === 'aim') { G.charging = true; G.aimPower = 0.08; G.chargeDir = 1; }
});
window.addEventListener('pointerup', () => {
  if (mouseDown && G.phase === 'aim' && G.charging && !G.panel) doCast();
  mouseDown = false;
});

// Headless playtest hook (playtest.mjs): drives the real state machine in a real browser.
window.__tideledger = {
  G, step: (dt) => update(dt), press: (key) => handleKey(key), release: (key) => handleKeyUp(key),
  setKey: (key, down) => { keys[key] = down; }, setMouse: (x, y, down) => { mouseX = x; mouseY = y; mouseDown = down; },
};

if (shotName) {
  stageShot(G, shotName);
  G.time = 12.4;
  drawGame(ctx, G);
  window.__tideledgerReady = true;
} else {
  spawnShadows();
  const panelParam = params.get('panel');
  if (panelParam) { G.phase = 'aim'; G.panel = panelParam; }
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    update(dt);
    drawGame(ctx, G);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  window.__tideledgerReady = true;
}
