// WebAudio-synthesised sound: cast whoosh, splash, bite plink, reel clicks, catch chime, ambient water.
let ctx = null, master = null, ambientNodes = null;
export function initSound() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    startAmbient();
  } catch { ctx = null; }
}
function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g); g.connect(master); osc.start(t); osc.stop(t + dur + 0.02);
}
function noise(dur, vol, filterFreq, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = filterFreq;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(filter); filter.connect(g); g.connect(master); src.start(t);
}
function startAmbient() {
  if (!ctx || ambientNodes) return;
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const white = Math.random() * 2 - 1; last = (last + 0.02 * white) / 1.02; data[i] = last * 3; }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
  const g = ctx.createGain(); g.gain.value = 0.05;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.13;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain); lfoGain.connect(g.gain);
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(); lfo.start();
  ambientNodes = { src, lfo };
}
export const sfx = {
  cast() { noise(0.35, 0.12, 1800); tone(320, 0.3, 'sine', 0.05, 90); },
  splash(big = false) { noise(big ? 0.5 : 0.28, big ? 0.3 : 0.16, 900); tone(big ? 140 : 220, 0.25, 'sine', 0.1, 60); },
  bite() { tone(880, 0.09, 'triangle', 0.22); tone(1174, 0.12, 'triangle', 0.2, null, 0.09); },
  hook(perfect) { tone(perfect ? 1046 : 659, 0.16, 'triangle', 0.25); if (perfect) tone(1568, 0.22, 'triangle', 0.22, null, 0.1); },
  reelClick() { noise(0.03, 0.06, 3200); },
  creak() { tone(90 + Math.random() * 40, 0.18, 'sawtooth', 0.04, 60); },
  snap() { noise(0.12, 0.3, 2600); tone(1400, 0.2, 'square', 0.08, 200); },
  escape() { tone(520, 0.35, 'sine', 0.14, 180); noise(0.3, 0.1, 800, 0.05); },
  catchFish(rarity) {
    const base = 523 + rarity * 90;
    [0, 4, 7, 12].forEach((step, i) => tone(base * Math.pow(2, step / 12), 0.28, 'triangle', 0.2, null, i * 0.09));
    noise(0.4, 0.14, 1000);
  },
  coin() { tone(1318, 0.08, 'square', 0.08); tone(1760, 0.16, 'square', 0.08, null, 0.07); },
  buy() { sfx.coin(); tone(880, 0.12, 'triangle', 0.12, null, 0.12); },
  quest() { [659, 880, 1108].forEach((f, i) => tone(f, 0.2, 'triangle', 0.16, null, i * 0.08)); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.4, 'triangle', 0.2, null, i * 0.13)); },
  ui() { tone(700, 0.05, 'triangle', 0.08); },
};
