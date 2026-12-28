// مؤثرات المشهد: تلال مرفوعة حول الحي (إزاحة)، وأقمشة ترفرف وينفذ منها نور الشمس، وجسيمات (رذاذ النافورة ودخان وغبار)، وضباب خفيف منجرف.
import { T } from './look.js';
export function effects() {
  const G = new T.Group(), keep = [], U = { uT: { value: 0 }, uSun: { value: 1 } }, use = x => (keep.push(x), x);
  /* التلال: شبكة تُرفع رؤوسها، ومركزها المستوي هو الحي */
  const hg = use(new T.PlaneGeometry(1000, 800, 100, 80).rotateX(-Math.PI / 2).translate(93, -0.3, 0)), p = hg.attributes.position, col = [], c = new T.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), away = Math.max(0, Math.abs(x - 93) - 270, Math.abs(z) - 170), k = Math.min(1, away / 90), h = k * k * (13 + 9 * Math.sin(x * 0.031) * Math.cos(z * 0.027) + 6 * Math.sin(x * 0.083 + z * 0.061)); p.setY(i, k ? h : -1.5); c.set(h > 16 ? '#9fbf5a' : h > 7 ? '#86b84a' : '#74b23e'); col.push(c.r, c.g, c.b); }
  hg.computeVertexNormals(); hg.setAttribute('color', new T.Float32BufferAttribute(col, 3)); G.add(new T.Mesh(hg, use(new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }))));
  /* القماش: حبال زينة وأعلام وغسيل. uv.y يقيس البعد عن الحبل فيزيد به التمايل */
  const pos = [], uv = [], cc = [], idx = [], COAT = ['#e8343c', '#2467b5', '#12a89a', '#ffd23f', '#f07f22', '#d42f77', '#f7f4ea'], line = [];
  const sheet = (x, y, z, w, h, along, color, tri) => { const at = pos.length / 3, nx = tri ? 2 : 4, ny = 4; c.set(color); for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = (i / nx - 0.5) * w * (tri ? 1 - j / ny : 1), v = j / ny; pos.push(x + (along ? u : 0), y - v * h, z + (along ? 0 : u)); uv.push(i / nx, v); cc.push(c.r, c.g, c.b); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = at + j * (nx + 1) + i; idx.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); } };
  for (const x of [-20, 20, 100, 148, -36, 44, 88, 130]) { line.push([x, 6.2, -8.6, x, 6.2, 8.6]); for (let i = 0; i < 17; i++) sheet(x, 6.2 - Math.sin((i + 0.5) / 17 * Math.PI) * 0.55, -8 + i, 0.55, 0.55, false, COAT[i % 6], true); }
  for (const [x, z] of [[-9, -61.5], [33, 61.5], [113, -61.5], [-92, -24], [150, 61.5]]) { line.push([x - 3, 2.7, z, x + 3, 2.7, z]); for (const e of [-3, 3]) line.push([x + e, 0, z, x + e, 2.8, z]); for (let i = 0; i < 5; i++) sheet(x - 2.2 + i * 1.1, 2.7, z, 0.85, 0.8 + i % 3 * 0.3, true, COAT[(i * 2 + 1) % 7]); }
  const cg = use(new T.BufferGeometry()); cg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); cg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); cg.setAttribute('color', new T.Float32BufferAttribute(cc, 3)); cg.setIndex(idx); cg.computeVertexNormals();
  const cloth = use(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: T.DoubleSide }));
  cloth.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat w = sin(uT * 3.2 + position.x * 1.7 + position.z * 1.3 + uv.y * 3.) * uv.y; transformed.x += w * .16; transformed.z += w * .12; transformed.y += abs(w) * .05;');
    /* نفاذ النور: القماش يضيء بلونه حين تكون الشمس خلفه */
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSun;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * .28 * uSun;'); };
  G.add(new T.Mesh(cg, cloth));
  const lg = use(new T.BufferGeometry()); lg.setAttribute('position', new T.Float32BufferAttribute(line.flat(), 3)); G.add(new T.LineSegments(lg, use(new T.LineBasicMaterial({ color: 0x2b3038 }))));
  /* الجسيمات: كل نقطة تدور حياتها في المظلل */
  const dot = (() => { const k = document.createElement('canvas'); k.width = k.height = 64; const x = k.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return use(new T.CanvasTexture(k)); })();
  let q = 41; const r = () => (q = q * 16807 % 2147483647) / 2147483647;
  const cloud = (n, color, size, opacity, spawn, move) => { const P = [], S = []; for (let i = 0; i < n; i++) { P.push(...spawn(r, i)); S.push(r()); } const g = use(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('seed', new T.Float32BufferAttribute(S, 1));
    const m = use(new T.PointsMaterial({ color, size, map: dot, transparent: true, opacity, depthWrite: false })); m.onBeforeCompile = s => { s.uniforms.uT = U.uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; attribute float seed;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + move); };
    const o = new T.Points(g, m); o.frustumCulled = false; G.add(o); };
  cloud(160, '#dff6ff', 0.14, 0.9, r => [-76, 3.1, -18], 'float a = seed * 90., k = fract(uT * .55 + seed); transformed.x += cos(a) * k * 2.6; transformed.z += sin(a) * k * 2.6; transformed.y += k * 3.2 - k * k * 6.;');
  cloud(90, '#e9edf0', 4.5, 0.5, (r, i) => [257, [30, 36, 27][i % 3], -50 + (i % 3) * 13], 'float k = fract(uT * .07 + seed); transformed.x += k * 16. + sin(seed * 40.) * k * 3.; transformed.y += k * 17.; transformed.z += cos(seed * 70.) * k * 4.;');
  cloud(500, '#fff2c8', 0.06, 0.55, r => [-100 + r() * 380, 0.3 + r() * 4, -68 + r() * 136], 'transformed.x += sin(uT * .3 + seed * 30.) * 1.5; transformed.y += sin(uT * .5 + seed * 50.) * .4; transformed.z += cos(uT * .25 + seed * 20.) * 1.5;');
  cloud(70, '#eef6e8', 14, 0.085, r => [-100 + r() * 380, 1.2 + r() * 1.5, -90 + r() * 180], 'transformed.x += sin(uT * .05 + seed * 6.) * 14.;');
  return { G, tick: (t, night = 0) => { U.uT.value = t; U.uSun.value = 1 - night; }, dispose() { keep.forEach(x => x.dispose()); } };
}
