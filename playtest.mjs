// Headless playtest: drives the real game in Chromium over CDP through a full loop —
// cast -> wait -> bite -> hook -> tension fight -> land -> Day Log -> shop purchase —
// then a Deep Expedition catch, the descend/surface choice, and banking the haul.
// Any console error or failed state transition exits non-zero. Usage: node playtest.mjs
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, mkdtemp } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir, tmpdir } from 'node:os';

const here = fileURLToPath(new URL('.', import.meta.url));
const gameRoot = join(here, 'game');
const chrome = join(homedir(), '.cache/ms-playwright/chromium_headless_shell-1148/chrome-linux/headless_shell');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

const server = createServer(async (req, res) => {
  const rel = (req.url || '/').split('?')[0];
  const path = normalize(join(gameRoot, rel === '/' ? 'index.html' : rel));
  if (!path.startsWith(gameRoot)) { res.writeHead(403); res.end(); return; }
  try {
    const body = await readFile(path);
    res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;

const profileDir = await mkdtemp(join(tmpdir(), 'tideledger-playtest-'));
const child = spawn(chrome, [
  '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--window-size=1280,720',
  '--remote-debugging-port=0', `--user-data-dir=${profileDir}`, 'about:blank',
], { stdio: ['ignore', 'pipe', 'pipe'] });

const devtoolsUrl = await new Promise((resolve, reject) => {
  let err = '';
  const timer = setTimeout(() => reject(new Error('chrome did not start: ' + err.slice(0, 400))), 20000);
  child.stderr.on('data', d => {
    err += d;
    const match = err.match(/DevTools listening on (ws:\/\/\S+)/);
    if (match) { clearTimeout(timer); resolve(match[1]); }
  });
  child.on('error', reject);
});
const debugPort = new URL(devtoolsUrl).port;
const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
const page = targets.find(t => t.type === 'page');
if (!page) throw new Error('no page target');

const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });

let nextId = 1;
const pending = new Map();
const consoleErrors = [];
ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(JSON.stringify(msg.error)));
    else resolve(msg.result);
  } else if (msg.method === 'Runtime.exceptionThrown') {
    consoleErrors.push('exception: ' + (msg.params.exceptionDetails?.text || 'unknown'));
  } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
    consoleErrors.push('console.error: ' + msg.params.args.map(a => a.value || a.description || '').join(' '));
  } else if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
    consoleErrors.push('log: ' + msg.params.entry.text);
  }
};
function send(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) {
    throw new Error('page error: ' + (result.exceptionDetails.exception?.description || result.exceptionDetails.text));
  }
  return result.result.value;
}

let exitCode = 0;
try {
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html?seed=7` });
  for (let i = 0; i < 100; i++) {
    if (await evaluate('window.__tideledgerReady === true')) break;
    await new Promise(r => setTimeout(r, 100));
  }

  const report = await evaluate(`(() => { try { return { log: (() => {
    const T = window.__tideledger, G = T.G, log = []; window.__playtestLog = log;
    const assert = (cond, label) => { log.push((cond ? 'ok   ' : 'FAIL ') + label); if (!cond) throw new Error(label); };
    const step = (n) => { for (let i = 0; i < n; i++) T.step(1 / 30); };

    function catchOne(label) {
      for (let attempt = 1; attempt <= 8; attempt++) {
        assert(G.phase === 'aim', label + ': aiming (attempt ' + attempt + ', phase=' + G.phase + ', hour=' + G.hour.toFixed(2) + ', msg=' + G.message + ')');
        T.setMouse(900, 180, false);
        T.press(' '); step(18); T.release(' ');
        assert(G.phase === 'cast', label + ': cast away');
        let guard = 0;
        while (G.phase === 'cast' && guard++ < 300) T.step(1 / 30);
        assert(G.phase === 'wait', label + ': lure in the water, waiting');
        guard = 0;
        while (G.phase === 'wait' && guard++ < 30 * 90) T.step(1 / 30);
        if (G.phase !== 'bite') { log.push('     no bite, reeling in'); T.press('r'); continue; }
        log.push('ok   ' + label + ': bite after ' + G.waitTime.toFixed(1) + 's');
        guard = 0;
        while (G.phase === 'bite' && G.biteWindow > 0.38 && guard++ < 100) T.step(1 / 30);
        T.press(' ');
        assert(G.phase === 'fight' && G.fight, label + ': hooked ' + (G.fight && G.fight.fish.name));
        guard = 0;
        while (G.phase === 'fight' && guard++ < 30 * 150) {
          const f = G.fight;
          T.setKey(' ', f.tension < f.safeLimit - 12 && f.tension > 18);
          T.setKey('shift', f.tension > f.safeLimit - 4);
          T.setKey('a', f.tell === 1);
          T.setKey('d', f.tell === -1);
          T.step(1 / 30);
        }
        for (const k of [' ', 'a', 'd', 'shift']) T.setKey(k, false);
        if (G.phase === 'landed') {
          log.push('ok   ' + label + ': landed ' + G.catchCard.kg.toFixed(1) + ' kg, worth ' + G.catchCard.coins + ' coins');
          return attempt;
        }
        log.push('     fight lost (' + G.message + '), casting again');
      }
      throw new Error(label + ': could not land a fish in 8 attempts');
    }

    // --- Career: full loop into the Day Log, then spend in the shop ---
    assert(G.phase === 'title', 'title screen');
    T.press('1'); T.press('enter');
    assert(G.mode === 'career' && G.phase === 'aim', 'career day started');
    catchOne('career');
    const purseBefore = G.profile.coins;
    T.press('k');
    assert(G.dayCatch.length === 1, 'catch counted in the Day Log');
    assert(G.dayCoins > 0 && G.profile.coins > purseBefore, 'day worth and purse both rose');
    assert(G.phase === 'aim', 'back to aiming after keep');
    T.press('s');
    assert(G.panel === 'shop', 'shop opens');
    T.press('tab'); T.press('tab'); T.press('tab');
    assert(G.shopTab === 3, 'bait wall shelf (all 432 baits)');
    const stockBefore = G.profile.baitStock[0] || 0, coinsBefore = G.profile.coins;
    T.selection = 0; G.selection = 0;
    T.press('enter');
    assert((G.profile.baitStock[0] || 0) === stockBefore + 5, 'bought 5 Bread Crumb');
    assert(G.profile.coins === coinsBefore - 10, 'paid 10 coins');
    T.press('escape');
    assert(G.panel === null, 'shop closes');
    T.press('v');
    assert(G.panel === 'achievements', 'achievements panel opens');
    T.press('escape');

    // --- Deep Expedition: catch, gamble panel, descend, surface and bank ---
    T.press('p'); T.press('q');
    assert(G.phase === 'title', 'back to title');
    T.press('3'); T.press('enter');
    assert(G.mode === 'expedition' && G.expedition && G.expedition.oxygen === 120, 'expedition starts, tank full');
    catchOne('expedition');
    const purseAtRisk = G.profile.coins;
    T.press('k');
    assert(G.phase === 'expeditionChoice', 'keep opens the descend/surface choice');
    assert(G.expedition.haulCoins > 0 && G.dayCoins === G.expedition.haulCoins, 'haul at risk in the hold, not banked');
    const oxygenBeforeDescend = G.expedition.oxygen;
    T.press('d');
    assert(G.expedition.band === 1 && G.water === 1 && G.phase === 'aim', 'descended to band 2');
    assert(G.expedition.oxygen < oxygenBeforeDescend, 'descending burned oxygen');
    const haul = G.expedition.haulCoins, purseBeforeSurface = G.profile.coins;
    T.press('u');
    assert(G.phase === 'dayEnd', 'surfaced to settlement');
    assert(G.expeditionResult && G.expeditionResult.banked === haul, 'haul banked on surface');
    assert(G.profile.coins === purseBeforeSurface + haul, 'purse rose by exactly the banked haul');
    assert(G.expeditionResult.won === false, 'early surface banks without winning');

    // --- Storm Chase (mode 7): storm weather forced, 10-fish target ---
    assert(T.modes.length === 8, '8 modes on the title screen');
    T.press('escape');
    assert(G.phase === 'title', 'back to title for Storm Chase');
    T.press('7'); T.press('enter');
    assert(G.mode === 'storm' && G.phase === 'aim' && G.dayTarget === 10, 'storm chase started, target 10');
    const stormNames = T.stormWeathers();
    assert(stormNames.length >= 5 && stormNames.includes(G.weather),
      'storm-family weather forced (' + G.weather + ' of ' + stormNames.length + ')');
    const firstStorm = G.weather;
    T.step(200); // weather timer expires: the replacement must still be storm-family
    assert(stormNames.includes(G.weather),
      'storm holds after weather turn (' + firstStorm + ' -> ' + G.weather + ')');

    // --- Golden Hour Rush (mode 8): light held, timer verdict ---
    T.press('p'); T.press('q');
    assert(G.phase === 'title', 'back to title for Golden Hour Rush');
    T.press('8'); T.press('enter');
    assert(G.mode === 'golden' && G.phase === 'aim' && G.dayTarget === 6, 'golden rush started, target 6');
    assert(G.weather === 'Golden Hour' && G.hour >= 17.2 && G.hour <= 19.2,
      'golden hour pinned (' + G.weather + ' ' + G.hour.toFixed(2) + ')');
    assert(G.timeLeft === 240, 'rush timer 240s');
    T.step(60);
    assert(G.weather === 'Golden Hour' && G.hour >= 17.2 && G.hour <= 19.2 && G.timeLeft < 240,
      'light held while timer runs (hour ' + G.hour.toFixed(2) + ')');
    T.step(220); // run the light out with an empty basket: a loss verdict
    assert(G.phase === 'dayEnd' && G.modeResult && G.modeResult.mode === 'golden' && G.modeResult.won === false,
      'golden rush loss verdict at timer end');
    assert((G.profile.stats.goldenRushDays || 0) >= 1, 'golden rush day stat tracked');
    return log;
    })() }; } catch (err) { return { log: window.__playtestLog || [], error: String(err && err.message || err) }; } })()`);

  for (const line of report.log) console.log(line);
  if (report.error) throw new Error(report.error);
  if (consoleErrors.length) {
    console.log('FAIL console errors:\n' + consoleErrors.join('\n'));
    exitCode = 1;
  } else {
    console.log('ok   console errors: 0');
    console.log('PLAYTEST PASSED');
  }
} catch (err) {
  console.error('PLAYTEST FAILED:', err.message);
  if (consoleErrors.length) console.error('console errors:\n' + consoleErrors.join('\n'));
  exitCode = 1;
} finally {
  try { ws.close(); } catch { /* already closed */ }
  child.kill('SIGKILL');
  server.close();
}
process.exit(exitCode);
