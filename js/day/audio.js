// أصوات «كهربائي الحي»: مولّدة في المتصفح، ولكل صوت مكان في الغرفة تسمعه من جهته.
let ac, out, vol = 0.8;
const ctx = () => { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); out = ac.createGain(); out.gain.value = vol; out.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); return ac; };
export const volume = v => { vol = v; if (out) out.gain.value = v; };
/** أذن اللاعب: موضعه واتجاه نظره. */
export function ear(x, y, z, yaw) { if (!ac) return; const l = ac.listener, f = [-Math.sin(yaw), 0, -Math.cos(yaw)]; if (l.positionX) { l.positionX.value = x; l.positionY.value = y; l.positionZ.value = z; l.forwardX.value = f[0]; l.forwardY.value = 0; l.forwardZ.value = f[2]; l.upX.value = 0; l.upY.value = 1; l.upZ.value = 0; } else { l.setPosition(x, y, z); l.setOrientation(...f, 0, 1, 0); } }
const place = at => { if (!at) return out; const p = ac.createPanner(); p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = 1; p.rolloffFactor = 1.1; if (p.positionX) { p.positionX.value = at[0]; p.positionY.value = at[1]; p.positionZ.value = at[2]; } else p.setPosition(...at); p.connect(out); return p; };
const tone = (to, f, at, len, v, type = 'sine', end = f) => { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(end, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, t + len); o.connect(g).connect(to); o.start(t); o.stop(t + len + 0.02); };
const hiss = (to, at, len, v, f, type = 'bandpass', q = 0.8) => { const t = ac.currentTime + at, b = ac.createBuffer(1, Math.ceil(ac.sampleRate * len), ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2; const s = ac.createBufferSource(), w = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; w.type = type; w.frequency.value = f; w.Q.value = q; g.gain.value = v; s.connect(w).connect(g).connect(to); s.start(t); };
const FX = {
  wood: o => { const k = 0.85 + Math.random() * 0.3; hiss(o, 0, 0.09, 0.5, 210 * k, 'lowpass'); tone(o, 105 * k, 0, 0.07, 0.16, 'sine', 62 * k); hiss(o, 0.05, 0.05, 0.05, 1500 * k); },
  tile: o => { const k = 0.85 + Math.random() * 0.3; hiss(o, 0, 0.045, 0.28, 1150 * k); tone(o, 150 * k, 0, 0.05, 0.1, 'sine', 90); hiss(o, 0.045, 0.05, 0.06, 2300 * k); },
  rug: o => hiss(o, 0, 0.11, 0.3, 170, 'lowpass'),
  rocker: o => { hiss(o, 0, 0.02, 0.9, 2700); tone(o, 300, 0, 0.03, 0.12, 'square', 150); hiss(o, 0.03, 0.016, 0.45, 3900); },
  breaker: o => { hiss(o, 0, 0.05, 1.3, 850, 'lowpass'); tone(o, 135, 0, 0.09, 0.4, 'triangle', 62); hiss(o, 0.012, 0.03, 0.5, 3100); },
  handle: o => { hiss(o, 0, 0.04, 0.5, 1900); hiss(o, 0.09, 0.03, 0.4, 2600); tone(o, 210, 0.09, 0.05, 0.1, 'triangle', 120); },
  shut: o => { hiss(o, 0, 0.13, 1.1, 260, 'lowpass'); tone(o, 92, 0, 0.14, 0.4, 'sine', 48); hiss(o, 0.02, 0.03, 0.4, 2100); },
  swing: o => hiss(o, 0, 0.5, 0.05, 700, 'bandpass', 2),
  lid: o => { hiss(o, 0, 0.035, 0.6, 2200); tone(o, 420, 0, 0.04, 0.07, 'triangle', 260); },
  locked: o => { for (const t of [0, 0.13]) { hiss(o, t, 0.035, 0.5, 1300); tone(o, 170, t, 0.05, 0.14, 'triangle', 110); } },
  done: o => [523, 659, 784].forEach((f, i) => tone(o, f, i * 0.1, 0.32, 0.16)),
};
export const sfx = (n, at) => { if (ctx()) FX[n](place(at)); };
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (ac && document.hidden) ac.suspend(); });
