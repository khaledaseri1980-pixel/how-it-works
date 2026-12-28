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
  soft: o => { const k = 0.9 + Math.random() * 0.2; hiss(o, 0, 0.06, 0.2, 520 * k, 'lowpass'); tone(o, 120 * k, 0, 0.05, 0.05, 'sine', 80); },
  tile: o => { const k = 0.85 + Math.random() * 0.3; hiss(o, 0, 0.045, 0.28, 1150 * k); tone(o, 150 * k, 0, 0.05, 0.1, 'sine', 90); hiss(o, 0.045, 0.05, 0.06, 2300 * k); },
  rug: o => hiss(o, 0, 0.11, 0.3, 170, 'lowpass'),
  rocker: o => { hiss(o, 0, 0.02, 0.9, 2700); tone(o, 300, 0, 0.03, 0.12, 'square', 150); hiss(o, 0.03, 0.016, 0.45, 3900); },
  breaker: o => { hiss(o, 0, 0.05, 1.3, 850, 'lowpass'); tone(o, 135, 0, 0.09, 0.4, 'triangle', 62); hiss(o, 0.012, 0.03, 0.5, 3100); },
  handle: o => { hiss(o, 0, 0.04, 0.5, 1900); hiss(o, 0.09, 0.03, 0.4, 2600); tone(o, 210, 0.09, 0.05, 0.1, 'triangle', 120); },
  shut: o => { hiss(o, 0, 0.13, 1.1, 260, 'lowpass'); tone(o, 92, 0, 0.14, 0.4, 'sine', 48); hiss(o, 0.02, 0.03, 0.4, 2100); },
  swing: o => hiss(o, 0, 0.5, 0.05, 700, 'bandpass', 2),
  lid: o => { hiss(o, 0, 0.035, 0.6, 2200); tone(o, 420, 0, 0.04, 0.07, 'triangle', 260); },
  locked: o => { for (const t of [0, 0.13]) { hiss(o, t, 0.035, 0.5, 1300); tone(o, 170, t, 0.05, 0.14, 'triangle', 110); } },
  ring: o => { for (const t of [0, 0.45]) for (let i = 0; i < 9; i++) tone(o, i % 2 ? 960 : 790, t + i * 0.04, 0.05, 0.12, 'triangle'); },
  bell: o => { tone(o, 659, 0, 0.7, 0.3); tone(o, 523, 0.35, 0.9, 0.3); },
  beep: o => { for (const t of [0, 0.16]) tone(o, 1760, t, 0.1, 0.14, 'square'); },
  dull: o => tone(o, 190, 0, 0.12, 0.14, 'triangle', 150),
  zap: o => { for (let i = 0; i < 7; i++) hiss(o, i * 0.045 + Math.random() * 0.02, 0.05, 1.4, 1800 + Math.random() * 2600); tone(o, 100, 0, 0.35, 0.35, 'sawtooth', 70); },
  screw: o => { for (let i = 0; i < 4; i++) hiss(o, i * 0.14, 0.09, 0.22, 2600 + i * 300, 'bandpass', 3); },
  walk: o => { const k = 0.85 + Math.random() * 0.3; hiss(o, 0, 0.06, 0.3, 700 * k); hiss(o, 0.04, 0.07, 0.12, 3200 * k); tone(o, 120 * k, 0, 0.05, 0.08, 'sine', 70); },
  bird: o => { const f = 2600 + Math.random() * 1600, n = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) tone(o, f * (1 + Math.random() * 0.15), i * 0.13, 0.09, 0.035, 'sine', f * (0.8 + Math.random() * 0.5)); },
  coin: o => { tone(o, 988, 0, 0.09, 0.13, 'triangle'); tone(o, 1319, 0.08, 0.28, 0.13, 'triangle'); },
  done: o => [523, 659, 784].forEach((f, i) => tone(o, f, i * 0.1, 0.32, 0.16)),
};
/** أصوات الأبواب والنوافذ مسجلة: ‏[الملف، قوته]، وإن لم تصل بعد فبديلها المولّد. */
const REC = { door: ['door_open', 1, 'handle'], doorshut: ['door_shut', 1.2, 'shut'], win: ['window_open', 1, 'handle'], winshut: ['window_shut', 1, 'shut'] }, ready = new Map();
export const sfx = (n, at) => { if (!ctx()) return; const r = REC[n]; if (!r) { FX[n](place(at)); return; } for (const [f] of Object.values(REC)) if (!ready.has(f)) { ready.set(f, null); clip(f).then(b => b ? ready.set(f, b) : ready.delete(f)); } const b = ready.get(r[0]); if (!b) { FX[r[2]](place(at)); return; } const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = 0.95 + Math.random() * 0.1; g.gain.value = r[1]; s.connect(g).connect(place(at)); s.start(); };
/** كلام إنجليزي من audio/day، والنص على الشاشة عربي. at مكان المتكلم. يرجع {level(), stop(), end} أو null إن تعذّر الصوت. */
const clips = new Map(), clip = n => { if (!clips.has(n)) clips.set(n, fetch(new URL(`../../audio/day/${n}.mp3`, import.meta.url)).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error(n))).then(b => ac.decodeAudioData(b)).catch(() => { clips.delete(n); return null; })); return clips.get(n); };
export const warm = list => { if (ctx()) list.forEach(clip); };
export async function speak(n, at) { if (!ctx()) return null; const b = await clip(n); if (!b) return null; const s = ac.createBufferSource(), a = ac.createAnalyser(), g = ac.createGain(), d = new Float32Array(512); s.buffer = b; a.fftSize = 512; g.gain.value = at ? 2.1 : 1.15; s.connect(a); a.connect(g); g.connect(place(at)); s.start(); return { end: new Promise(ok => { s.onended = ok; }), stop: () => { try { s.stop(); } catch { /* انتهى */ } }, level() { a.getFloatTimeDomainData(d); let e = 0; for (const x of d) e += x * x; return Math.min(1, Math.sqrt(e / d.length) * 6.5); } }; }
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (ac && document.hidden) ac.suspend(); });
