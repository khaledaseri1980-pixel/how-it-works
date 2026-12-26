// مؤثرات مولّدة في المتصفح: لا ملفات ولا موسيقى.
let ac, out, muted = false;
export const mute = v => { muted = v; if (out) out.gain.value = v ? 0 : 0.8; };
function ctx() {
  if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); out = ac.createGain(); out.gain.value = muted ? 0 : 0.8; out.connect(ac.destination); }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(f, at, len, { type = 'sine', vol = 0.3, to = f } = {}) {
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len);
}
function noise(at, len, vol, freq, type = 'highpass') {
  const t = ac.currentTime + at, b = ac.createBuffer(1, Math.ceil(ac.sampleRate * len), ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = b; f.type = type; f.frequency.value = freq; g.gain.value = vol; s.connect(f).connect(g).connect(out); s.start(t);
}
const FX = {
  hum: () => [100, 200, 300].forEach((f, i) => tone(f, 0, 1.7, { type: 'sawtooth', vol: 0.12 / (i + 1) })),
  tap: () => { tone(620, 0, 0.045, { type: 'triangle', vol: 0.16, to: 880 }); noise(0, 0.012, 0.18, 3000); },
  contact: () => { noise(0, 0.018, 0.7, 4200); tone(2300, 0, 0.05, { type: 'triangle', vol: 0.12, to: 1900 }); tone(3400, 0.012, 0.035, { vol: 0.07 }); },
  clack: () => { noise(0, 0.03, 0.8, 2600); tone(2100, 0.02, 0.045, { type: 'triangle', vol: 0.1 }); tone(170, 0, 0.07, { type: 'square', vol: 0.22 }); tone(85, 0.012, 0.1, { type: 'triangle', vol: 0.4 }); },
  pick: () => tone(900, 0, 0.05, { type: 'triangle', vol: 0.2 }),
  connect: () => { noise(0, 0.04, 0.6, 2500); tone(220, 0.02, 0.09, { type: 'square', vol: 0.15, to: 160 }); noise(0.11, 0.03, 0.4, 3500); },
  turn: () => { noise(0, 0.03, 0.35, 3200); tone(340 + Math.random() * 60, 0, 0.035, { type: 'square', vol: 0.05 }); },
  tight: () => { tone(180, 0, 0.1, { type: 'square', vol: 0.12, to: 120 }); noise(0, 0.05, 0.5, 1500); },
  snap: () => { noise(0, 0.05, 0.9, 1400); tone(150, 0, 0.1, { vol: 0.5, to: 80 }); noise(0.07, 0.03, 0.5, 2600); },
  level: () => { tone(1320, 0, 0.18, { vol: 0.18 }); tone(1760, 0.09, 0.25, { vol: 0.16 }); },
  rocker: () => { noise(0, 0.025, 0.9, 1800); tone(260, 0, 0.05, { type: 'square', vol: 0.14, to: 140 }); },
  breaker: () => { noise(0, 0.07, 0.9, 900, 'lowpass'); tone(120, 0, 0.14, { vol: 0.5, to: 60 }); },
  beep: () => tone(2000, 0, 0.12, { type: 'square', vol: 0.08 }),
  ok: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.3, { vol: 0.22 })),
  warn: () => [440, 330].forEach((f, i) => tone(f, i * 0.2, 0.22, { type: 'triangle', vol: 0.3 })),
  dead: () => tone(160, 0, 0.3, { type: 'triangle', vol: 0.25, to: 90 }),
  dial: () => [350, 440].forEach(f => { const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.12, t); g.gain.setValueAtTime(0.12, t + 1.5); g.gain.linearRampToValueAtTime(0.001, t + 1.6); o.connect(g).connect(out); o.start(t); o.stop(t + 1.65); }),
  ring: () => { for (let i = 0; i < 16; i++) tone(i % 2 ? 1180 : 940, i * 0.07, 0.12, { type: 'triangle', vol: 0.18 }); },
  bell: () => { for (const [f, t] of [[988, 0], [784, 0.42]]) { tone(f, t, 0.9, { vol: 0.32 }); tone(f * 2.76, t, 0.35, { vol: 0.07 }); noise(t, 0.015, 0.4, 4000); } },
  fan: () => { noise(0, 2.4, 0.5, 420, 'lowpass'); tone(70, 0, 2, { type: 'triangle', vol: 0.12, to: 95 }); },
  zap: () => { for (let i = 0; i < 9; i++) noise(i * 0.07 + Math.random() * 0.03, 0.05, 0.9, 1800); tone(100, 0, 0.65, { type: 'sawtooth', vol: 0.3 }); },
  bang: () => { noise(0, 0.55, 1.4, 1200, 'lowpass'); tone(90, 0, 0.45, { vol: 0.7, to: 35 }); noise(0.02, 0.12, 1, 3000); tone(100, 0.3, 0.3, { type: 'sawtooth', vol: 0.12 }); },
};
/** أصوات مستمرة: طنين الملف وهو جاذب، ودوران المحرك. إيقاف الملف يوقف المحرك معه. */
const LOOP = { coil: [[100, 0.07], [200, 0.045], [300, 0.02], [400, 0.012]], motor: [[50, 0.1], [100, 0.09], [148, 0.05], [297, 0.03], [596, 0.012]] }, live = {};
export function drone(on, name = 'coil') {
  if (!on) { for (const n of name === 'coil' ? Object.keys(live) : [name]) { const c = live[n]; if (!c) continue; delete live[n]; c.g.gain.setTargetAtTime(0, ac.currentTime, n === 'motor' ? 0.25 : 0.03); c.o.forEach(o => o.stop(ac.currentTime + (n === 'motor' ? 1.2 : 0.25))); } return; }
  if (live[name] || !ctx()) return; const slow = name === 'motor', g = ac.createGain(); g.gain.setValueAtTime(0, ac.currentTime); g.gain.setTargetAtTime(1, ac.currentTime + 0.05, slow ? 0.4 : 0.05); g.connect(out);
  live[name] = { g, o: LOOP[name].map(([f, v]) => { const o = ac.createOscillator(), q = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(slow ? f * 0.5 : f, ac.currentTime); if (slow) o.frequency.exponentialRampToValueAtTime(f, ac.currentTime + 1.2); q.gain.value = v; o.connect(q).connect(g); o.start(); return o; }) };
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (ac && live.coil) document.hidden ? ac.suspend() : ac.resume(); });
export const play = n => { if (ctx()) FX[n](); };
