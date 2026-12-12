// Synthesized WebAudio sound effects — no audio files, fully offline, mutable.
let ctx = null;
let muted = false;
export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }
function ensureContext() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.16, slideTo = null, delay = 0) {
  if (muted) return;
  const c = ensureContext(); if (!c) return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator(); const g = c.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
function noiseBurst(dur, gain = 0.2, freq = 900) {
  if (muted) return;
  const c = ensureContext(); if (!c) return;
  const buf = c.createBuffer(1, Math.max(1, c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination); src.start();
}
export const sfx = {
  click: () => tone(620, 0.07, 'triangle', 0.1),
  draw: () => noiseBurst(0.09, 0.07, 2400),
  slash: () => { noiseBurst(0.16, 0.22, 1500); tone(320, 0.14, 'sawtooth', 0.07, 90); },
  heavy: () => { noiseBurst(0.3, 0.3, 500); tone(120, 0.32, 'sine', 0.28, 45); },
  block: () => tone(240, 0.16, 'square', 0.09, 170),
  fire: () => noiseBurst(0.4, 0.2, 700),
  heal: () => { tone(523, 0.22, 'sine', 0.12); tone(784, 0.3, 'sine', 0.12, null, 0.1); },
  coin: () => { tone(1180, 0.09, 'square', 0.07); tone(1560, 0.16, 'square', 0.07, null, 0.07); },
  hurt: () => tone(200, 0.2, 'sawtooth', 0.14, 80),
  power: () => { tone(392, 0.25, 'triangle', 0.14); tone(587, 0.3, 'triangle', 0.14, null, 0.09); tone(880, 0.4, 'triangle', 0.12, null, 0.18); },
  death: () => tone(330, 0.7, 'sawtooth', 0.12, 55),
  victory: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.42, 'triangle', 0.15, null, i * 0.14)),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.55, 'triangle', 0.14, null, i * 0.2)),
};
