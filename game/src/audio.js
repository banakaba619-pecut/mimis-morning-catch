// Procedural WebAudio: cast whoosh, bite plip, reel clicks, splash, coin, frenzy drums.
let ctx = null;
let muted = false;
export function setMuted(value) { muted = value; }
export function unlockAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator(); const g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
function noise(dur, gain = 0.1, freq = 900, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t0);
}
export const sfx = {
  cast: () => noise(0.35, 0.08, 1400),
  plip: () => tone(620, 0.12, 'sine', 0.1, 240),
  bite: () => { tone(980, 0.1, 'square', 0.07); tone(1240, 0.14, 'square', 0.07, null, 0.09); },
  hook: () => tone(300, 0.18, 'triangle', 0.14, 700),
  reel: () => tone(1500 + Math.random() * 500, 0.03, 'square', 0.025),
  splash: () => noise(0.3, 0.14, 700),
  coin: () => { tone(1320, 0.09, 'square', 0.06); tone(1760, 0.16, 'square', 0.06, null, 0.08); },
  snap: () => { noise(0.12, 0.16, 2600); tone(220, 0.3, 'sawtooth', 0.08, 70); },
  frenzy: () => { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.22, 'triangle', 0.13, null, i * 0.09)); noise(0.5, 0.06, 500); },
  buy: () => { tone(880, 0.1, 'triangle', 0.1); tone(1174, 0.18, 'triangle', 0.1, null, 0.09); },
  deny: () => tone(180, 0.2, 'square', 0.07, 120),
  dayEnd: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.11, null, i * 0.14)),
};
