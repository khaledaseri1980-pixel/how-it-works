// أدوات ألعاب المواقف: غرفة، وأجهزة منزلية، وشخص بلا ملامح، وقاطعان، وأسئلة. تستعملها rescue.js وtripping.js وinspect.js وrepair.js وbill.js وغيرها.
import { M, T, group, orb, rod, screw, slab, v3, words } from './scene.js';

export const lum = (color, hot = color) => { const m = M.std(color, { emissive: hot, emissiveIntensity: 0, roughness: 0.5 }); m.on = k => { m.emissiveIntensity = 1.5 * k; }; return m; };
/** قضيب بين نقطتين. */
export const stick = (a, b, r, m) => { const p = v3(...a), q = v3(...b), d = q.clone().sub(p), o = rod(r, d.length(), m, p.clone().add(q).multiplyScalar(0.5).toArray(), 'y', r, 12); o.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); return o; };
/** سلك مرن يمر بنقاط. */
export const wire = (pts, r = 0.13, m = M.dark()) => { const o = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => v3(...p))), 50, r, 10), m); o.castShadow = true; return o; };
export const plane = (a, b, m, p, rx = -Math.PI / 2) => { const o = new T.Mesh(new T.PlaneGeometry(a, b), m); o.position.set(...p); o.rotation.x = rx; o.receiveShadow = true; return o; };
/** أرضية وحافة الجدار عند الارتفاع y. */
export const ground = (S, y, color = 0xb08d68) => S.add(plane(200, 60, M.std(color, { roughness: 0.75 }), [0, y, 30]), slab(200, 1, 0.25, 0.05, M.white(), [0, y + 0.5, 0]));
export const note = (t, x, y, z = 2, k) => [t, () => v3(x, y, z), k];

/** شرح في صفحات متتابعة، ثم end. الصفحة نص، أو [نص، ما يُفعل عند ظهورها]. */
export function pages(g, list, end, last = 'ابدأ') { const go = n => { const p = list[n], [t, f] = Array.isArray(p) ? p : [p]; f?.(); g.say(t, n < list.length - 1 ? ['التالي', () => go(n + 1)] : [last, end]); }; go(0); }
/** سؤال بخيارات: ‏[[نص الزر، صحيح؟، التعليل]]. الخطأ يشرح السبب ويعيد السؤال. */
export function quiz(g, q, opts, end) { const ask = () => { g.targets([]); g.say(q, ...opts.map(([t, ok, why, f]) => [t, () => { g.sound(ok ? 'ok' : 'warn'); f?.(); g.say(why, ok ? ['تابع', end] : ['فكّر من جديد', ask]); }])); }; ask(); }
export const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- شخص بلا ملامح إلا الفم ---------- */
export function person(shirt = 0x2f6fb0, pants = 0x39424f) {
  const skin = M.std(0xc99a77, { roughness: 0.7 }), cloth = M.std(shirt, { roughness: 0.8 }), leg = M.std(pants, { roughness: 0.8 }), cap = (r, l, m, p) => { const o = new T.Mesh(new T.CapsuleGeometry(r, l, 8, 20), m); o.position.set(...p); o.castShadow = o.receiveShadow = true; return o; };
  const arm = s => { const a = group(cap(0.4, 1.5, cloth, [0, -0.95, 0])), f = group(cap(0.33, 1.4, skin, [0, -0.95, 0]), orb(0.42, skin, [0, -2.05, 0])); f.position.y = -2; a.add(f); a.position.set(s * 1.5, 7.9, 0); a.fore = f; return a; };
  const g = group(cap(1.05, 2.2, cloth, [0, 6.6, 0]), cap(0.35, 0.4, skin, [0, 8.8, 0]), orb(1.05, skin, [0, 10, 0]), (() => { const h = new T.Mesh(new T.SphereGeometry(1.12, 28, 16, 0, Math.PI * 2, 0, 1.45), M.std(0x2b2320, { roughness: 0.95 })); h.position.set(0, 10.05, -0.08); h.castShadow = true; return h; })(), slab(0.5, 0.09, 0.05, 0.04, M.std(0x8a4a3c), [0, 9.62, 0.99], [], 0.01), cap(0.5, 3.6, leg, [-0.55, 2.7, 0]), cap(0.5, 3.6, leg, [0.55, 2.7, 0]), slab(0.9, 0.5, 1.5, 0.2, M.dark(), [-0.55, 0.25, -0.45]), slab(0.9, 0.5, 1.5, 0.2, M.dark(), [0.55, 0.25, -0.45]));
  g.R = arm(1); g.L = arm(-1); g.add(g.R, g.L); g.R.rotation.z = 0.12; g.L.rotation.z = -0.12; return g;
}

/* ---------- قاطع وحماية تسرب على سكة ---------- */
export function unit(n, title, sub, hue) {
  const w = n * 1.5 - 0.08, g = group(slab(w, 4, 1, 0.08, M.white()), slab(w, 1.8, 0.5, 0.08, M.white(), [0, 0, 0.95]), words(title, Math.min(w * 0.92, 2.3), [0, -0.66, 1.47], '#1d3a63', 220), words(sub, Math.min(w * 0.8, 1.4), [0, 0.68, 1.47], '#b8322c', 200)), lever = slab(Math.min(w * 0.5, 0.95), 0.42, 0.55, 0.06, hue, [0, 0, 1.4], [], 0.04);
  for (let i = 0; i < n; i++) for (const y of [1.5, -1.5]) g.add(screw([(i - (n - 1) / 2) * 1.5, y, 1.02], 0.22, 0)); g.add(lever); g.set = k => { g.on = k; lever.position.y = k ? 0.26 : -0.16; }; g.set(true); return g;
}

/* ---------- أجهزة: قاعدتها عند y = 0، وon(k) لمبتها أو ضوؤها ---------- */
const led = lum(0x3a4148, 0x35ff70);
export const kit = {
  kettle(c = 0xc9ccd0) { const L = led.clone(); L.on = k => { L.emissiveIntensity = 2 * k; }; const g = group(rod(1.35, 0.3, M.dark(), [0, 0.15, 0], 'y'), rod(1.05, 2.3, M.std(c, { metalness: 0.8, roughness: 0.3 }), [0, 1.5, 0], 'y', 1.25), rod(1.02, 0.25, M.dark(), [0, 2.75, 0], 'y', 1.06), orb(0.2, M.dark(), [0, 2.95, 0]), slab(0.35, 1.8, 0.4, 0.15, M.dark(), [1.55, 1.5, -0.2]), slab(0.7, 0.3, 0.4, 0.1, M.dark(), [1.3, 2.3, -0.2]), slab(0.5, 0.25, 0.3, 0.08, M.dark(), [1.35, 0.7, -0.15]), rod(0.12, 0.08, L, [1.35, 0.7, 0.2])); g.on = k => L.on(k); return g; },
  toaster(c = 0xc8372d) { const L = lum(0x40130a, 0xff5a1a), g = group(slab(3.2, 2, 1.9, 0.4, M.std(c, { roughness: 0.35 }), [0, 1.15, -0.95], [], 0.12), slab(2.4, 0.06, 0.4, 0.02, L, [0, 2.15, -0.7], [], 0.01), slab(2.4, 0.06, 0.4, 0.02, L, [0, 2.15, 0.15], [], 0.01), slab(0.3, 0.35, 0.3, 0.06, M.dark(), [1.75, 1.5, -0.15])); g.on = k => L.on(k); return g; },
  heater() { const L = lum(0x5a5f66, 0xff4a12), g = group(slab(3.6, 3.6, 1.1, 0.3, M.std(0xe6e3da), [0, 2.2, -0.5], [[0, 0.1, 3, 2.7, 0.2]], 0.08), slab(3.1, 2.8, 0.05, 0.1, M.dark(), [0, 2.3, -0.35]), ...[1.4, 2.3, 3.2].map(y => rod(0.17, 2.8, L, [0, y, 0.1], 'x')), ...[-1.2, 1.2].map(x => slab(0.4, 0.4, 1.6, 0.1, M.dark(), [x, 0.22, -0.8]))); g.on = k => L.on(k); return g; },
  lamp() { const L = M.std(0xf1e3c4, { side: T.DoubleSide, emissive: 0xffc36a, emissiveIntensity: 0 }), c = new T.Mesh(new T.CylinderGeometry(0.75, 1.35, 1.6, 28, 1, true), L), g = group(rod(0.9, 0.25, M.dark(), [0, 0.13, 0], 'y'), rod(0.1, 2.6, M.brass(), [0, 1.4, 0], 'y'), c); c.position.y = 3; c.castShadow = true; g.on = k => { L.emissiveIntensity = 1.2 * k; }; return g; },
  iron(c = 0x2f6fb0) { const s = new T.Shape(); s.moveTo(-1.8, -0.9); s.lineTo(-1.8, 0.9); s.lineTo(0.3, 0.9); s.quadraticCurveTo(1.6, 0.6, 2.2, 0); s.quadraticCurveTo(1.6, -0.6, 0.3, -0.9); s.closePath(); const ex = (d, m, y) => { const o = new T.Mesh(new T.ExtrudeGeometry(s, { depth: d, bevelSize: 0.05, bevelThickness: 0.05 }), m); o.rotation.x = -Math.PI / 2; o.position.y = y; o.castShadow = true; return o; }, L = lum(0x40130a, 0xff3b1a), g = group(ex(0.25, M.steel(), 0.05), ex(0.8, M.std(c), 0.4), slab(2.4, 0.4, 0.5, 0.18, M.std(c), [-0.6, 2.3, -0.25]), slab(0.45, 1.2, 0.5, 0.12, M.std(c), [-1.6, 1.75, -0.25]), slab(0.45, 1.2, 0.5, 0.12, M.std(c), [0.4, 1.75, -0.25]), orb(0.14, L, [-0.6, 1.35, 0.6])); g.on = k => L.on(k); return g; },
  fridge() { const g = group(slab(4.2, 9.4, 3.4, 0.25, M.std(0xdfe3e6, { roughness: 0.35 }), [0, 4.8, -1.6]), slab(4.1, 0.08, 0.05, 0.02, M.dark(), [0, 6.4, 1.8]), slab(0.2, 1.8, 0.35, 0.08, M.steel(), [1.6, 7.6, 1.8]), slab(0.2, 2.6, 0.35, 0.08, M.steel(), [1.6, 4.6, 1.8])); g.on = () => {}; return g; },
  washer() { const L = led.clone(); L.on = k => { L.emissiveIntensity = 2 * k; }; const g = group(slab(4.6, 5.6, 3.4, 0.2, M.white(), [0, 2.9, -1.6]), rod(1.75, 0.3, M.steel(), [0, 2.4, 1.9]), rod(1.4, 0.32, M.std(0x203040, { roughness: 0.1 }), [0, 2.4, 1.95]), slab(4.2, 0.8, 0.06, 0.08, M.std(0xd5dadd), [0, 5.1, 1.78]), rod(0.3, 0.25, M.steel(), [1.4, 5.1, 1.95]), rod(0.12, 0.1, L, [-1.5, 5.1, 1.9])); g.on = k => L.on(k); return g; },
  tv() { const L = lum(0x101820, 0x3f8fe0), g = group(slab(6.4, 3.8, 0.4, 0.12, M.dark(), [0, 2.6, 0]), slab(6, 3.4, 0.05, 0.05, L, [0, 2.6, 0.4], [], 0.01), slab(2.6, 0.2, 1.6, 0.08, M.dark(), [0, 0.12, -0.6]), rod(0.2, 0.8, M.dark(), [0, 0.5, 0.1], 'y')); g.on = k => L.on(k * 0.6); return g; },
  ac() { const L = led.clone(); L.on = k => { L.emissiveIntensity = 2 * k; }; const g = group(slab(7.4, 2.3, 1.8, 0.4, M.white(), [0, 0, 0], [], 0.12), slab(6.6, 0.28, 0.06, 0.08, M.dark(), [0, -0.75, 1.76]), rod(0.1, 0.06, L, [2.9, 0.3, 1.82])); g.on = k => L.on(k); return g; },
};
/** وجه مقبس على الجدار. */
export const face = (x, y, s = 1) => { const g = group(slab(2.6, 2.6, 0.45, 0.2, M.white()), ...[[0, 0.45, 0.2, 0.4], [-0.45, -0.25, 0.38, 0.18], [0.45, -0.25, 0.38, 0.18]].map(([a, b, c, d]) => slab(c, d, 0.03, 0.02, M.dark(), [a, b, 0.44], [], 0.005))); g.position.set(x, y, 0); g.scale.setScalar(s); return g; };
export const plug = (m = M.dark()) => group(slab(1.5, 1.5, 0.8, 0.25, m), rod(0.17, 0.6, m, [0, -0.9, 0.4], 'y'));
/** مجسّا جهاز القياس: touch(a, b) يضعهما على نقطتين، وhide() يخفيهما. */
export function probes(S) { const [a, b] = [0xc62f2b, 0x23262c].map((c, i) => { const q = group(rod(0.07, 0.9, M.steel(), [0, 0, 0.45]), rod(0.2, 2.6, M.std(c), [0, 0, 2.2], 'z', 0.24)); q.rotation.set(i ? 0.75 : -0.75, i ? 0.35 : -0.35, 0); q.visible = false; S.add(q); return q; }); return { touch(p, q) { a.position.copy(p); b.position.copy(q); a.visible = b.visible = true; }, hide() { a.visible = b.visible = false; } }; }
