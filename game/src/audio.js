// audio.js — synthesized WebAudio sound: card whooshes, hits, blocks, coins and victory arpeggios.
// No audio files; every sound is oscillators and filtered noise. M toggles mute.

let ctx = null, muted = false;
export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.12, slideTo = null, delay = 0) {
  if (muted) return; const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol = 0.1, freq = 1200, delay = 0) {
  if (muted) return; const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = vol;
  src.connect(f).connect(g).connect(c.destination); src.start(t);
}
export const sfx = {
  draw: () => noise(0.09, 0.05, 2400),
  play: () => { noise(0.14, 0.09, 900); tone(520, 0.12, 'triangle', 0.06, 880); },
  hit: () => { noise(0.12, 0.14, 500); tone(160, 0.14, 'square', 0.08, 60); },
  bigHit: () => { noise(0.25, 0.18, 350); tone(110, 0.3, 'sawtooth', 0.1, 45); },
  block: () => { tone(340, 0.1, 'triangle', 0.09); tone(510, 0.14, 'triangle', 0.07, null, 0.05); },
  hurt: () => tone(220, 0.18, 'sawtooth', 0.09, 90),
  burn: () => noise(0.3, 0.07, 1800),
  coin: () => { tone(1320, 0.08, 'square', 0.05); tone(1760, 0.14, 'square', 0.05, null, 0.07); },
  heal: () => [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'sine', 0.08, null, i * 0.09)),
  power: () => [392, 523, 659, 1046].forEach((f, i) => tone(f, 0.25, 'triangle', 0.08, null, i * 0.07)),
  victory: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.4, 'triangle', 0.1, null, i * 0.12)),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'sine', 0.1, null, i * 0.18)),
  click: () => tone(700, 0.05, 'triangle', 0.05),
  turn: () => tone(440, 0.09, 'triangle', 0.06, 660),
};
