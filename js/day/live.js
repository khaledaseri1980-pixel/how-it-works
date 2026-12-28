// الحي يتغير بسببك: ما يظهر في الشارع بعد كل إصلاح، وبعد كل تطوير لورشة سعد. كله مجسمات خفيفة بأوجه مستوية.
import { T, canvasMap } from './look.js';
/** ‏[متى يظهر، الخبر الذي يُقال مرة واحدة]. */
export const NEWS = [
  ['layla', s => !!s.layla, 'أم ليلى زرعت ورودًا عند بابها بعد أن عاد نور بيتها.'],
  ['yusuf', s => !!s.yusuf, 'ثلاجة أم يوسف تعمل. وضعت طاولة عصير بارد أمام بيتها.'],
  ['nasser', s => !!s.nasser, 'أضاء مدخل عمارة السلم، ووضع أبو ناصر كرسيين يجلس عليهما مع جيرانه.'],
  ['flags', s => !!(s.layla && s.yusuf && s.nasser), 'زيّن الجيران الشارع بالأعلام الملونة شكرًا لك.'],
  ['sign', s => !!s.own?.sign, 'لافتة «ورشة سعد» معلّقة فوق كراجك.'],
];
export const shown = set => NEWS.filter(n => n[1](set)).map(n => n[0]);
/** أول خبر لم يُقل بعد. */
export const fresh = set => NEWS.find(n => n[1](set) && !set.news?.[n[0]]) || null;
export function live(scene) {
  const M = {}, mat = (c, o = {}) => M[c] ||= new T.MeshStandardMaterial({ color: c, roughness: 0.75, flatShading: true, ...o }), sets = {}, all = new T.Group(); scene.add(all);
  const kit = () => { const g = new T.Group(), put = (geo, c, x, y, z, o) => { const m = new T.Mesh(geo, mat(c, o)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; }; return { g, put, box: (w, h, d, c, x, y, z) => put(new T.BoxGeometry(w, h, d), c, x, y, z), rod: (r, h, c, x, y, z, r2 = r) => put(new T.CylinderGeometry(r2, r, h, 9), c, x, y, z), ball: (r, c, x, y, z) => put(new T.IcosahedronGeometry(r, 0), c, x, y, z) }; };
  const Y = 0.13, make = {
    layla() { const k = kit(), C = ['#ff5d73', '#ffd23f', '#ffffff', '#c86bd6']; [120.75, 120.15, 123.25, 123.85].forEach((x, i) => { k.rod(0.13, 0.26, '#d9683c', x, Y + 0.13, -6.55, 0.18); for (let j = 0; j < 5; j++) { const a = j * 1.26 + i, r = j ? 0.1 : 0; k.rod(0.008, 0.2, '#3f8f3a', x + Math.cos(a) * r, Y + 0.34, -6.55 + Math.sin(a) * r); k.ball(0.055, C[(i + j) % 4], x + Math.cos(a) * r, Y + 0.45 + (j % 2) * 0.04, -6.55 + Math.sin(a) * r); } }); return k.g; },
    yusuf() { const k = kit(), x = 43.2, z = -7.05; k.box(1.2, 0.05, 0.55, '#ffd23f', x, Y + 0.72, z); for (const a of [-0.52, 0.52]) for (const b of [-0.2, 0.2]) k.box(0.05, 0.7, 0.05, '#f7f3ea', x + a, Y + 0.35, z + b); k.rod(0.09, 0.24, '#ff9b2f', x - 0.35, Y + 0.865, z, 0.075); k.rod(0.077, 0.02, '#ffffff', x - 0.35, Y + 0.995, z); for (let i = 0; i < 3; i++) k.rod(0.032, 0.1, i === 1 ? '#ff5d73' : '#ff9b2f', x + i * 0.17, Y + 0.795, z + (i % 2) * 0.08, 0.04); return k.g; },
    nasser() { const k = kit(); k.put(new T.SphereGeometry(0.09, 10, 8), '#fff3c4', 25.86, 2.62, -8.2, { emissive: 0xffd98a, emissiveIntensity: 1.6 }); k.box(0.16, 0.05, 0.2, '#3a4550', 25.86, 2.74, -8.25); for (const x of [28.4, 29.4]) { k.box(0.46, 0.05, 0.44, '#2fa39a', x, Y + 0.44, -7.75); k.box(0.46, 0.5, 0.05, '#2fa39a', x, Y + 0.72, -7.96); for (const a of [-0.2, 0.2]) for (const b of [-0.18, 0.18]) k.box(0.04, 0.42, 0.04, '#f7f3ea', x + a, Y + 0.21, -7.75 + b); } return k.g; },
    flags() { const P = [], C = [], col = ['#ff5d73', '#ffd23f', '#35c46a', '#2f9be0', '#ff9b2f'].map(c => new T.Color(c)), rope = new T.Group(), K = mat('rope', { color: 0xffffff, vertexColors: true, side: T.DoubleSide }), R = mat('#f7f3ea'); for (const x of [33, 58.8, 113]) { const y = t => 5.4 - Math.sin(t * Math.PI) * 0.7; for (let i = 0; i < 15; i++) { const a = (i + 0.15) / 15, b = (i + 0.85) / 15, z = t => 4.05 - t * 11.4; P.push(x, y(a), z(a), x, y(b), z(b), x, y((a + b) / 2) - 0.42, z((a + b) / 2)); for (let j = 0; j < 3; j++) C.push(...col[i % 5].toArray()); } const l = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map(t => new T.Vector3(x, y(t), 4.05 - t * 11.4))), 16, 0.012, 4), R); rope.add(l); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, K); m.castShadow = true; rope.add(m); return rope; },
    sign() { const g = new T.Group(), t = canvasMap(1024, 230, (c, w, h) => { c.fillStyle = '#0f3a5f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffc83d'; c.lineWidth = 12; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = '#fff'; c.font = '700 128px system-ui, sans-serif'; c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ورشة سعد', w / 2, h / 2 + 8); }), f = new T.Mesh(new T.PlaneGeometry(2.3, 0.52), M.sign = new T.MeshStandardMaterial({ map: t, roughness: 0.5 })), b = new T.Mesh(new T.BoxGeometry(2.36, 0.58, 0.07), mat('#ffc83d')); f.position.set(7, 2.7, -8.115); b.position.set(7, 2.7, -8.155); b.castShadow = true; g.add(b, f); return g; },
  };
  return { G: all, update(set) { let n = 0; const on = shown(set); for (const k in make) { const v = on.includes(k); if (v && !sets[k]) { sets[k] = make[k](); all.add(sets[k]); sets[k].traverse(o => { o.updateMatrix(); o.matrixAutoUpdate = false; }); n++; } if (sets[k]) sets[k].visible = v; } return n; }, dispose() { for (const m of Object.values(M)) { m.map?.dispose(); m.dispose(); } } };
}
/** عوائق ما يظهر في الشارع: لا يمر أحد من خلال الطاولة ولا الكرسيين. */
export const BLOCKS = { yusuf: [[42.6, -7.35, 43.8, -6.76]], nasser: [[28.15, -8, 28.65, -7.5], [29.15, -8, 29.65, -7.5]] };
