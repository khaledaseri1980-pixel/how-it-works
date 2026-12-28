// العمل باليد: براغي الأغطية بالمفك، وقطع تتناثر على الأرض بعد العمل فتلتقطها واحدة واحدة.
import { T } from './look.js';
import { sfx } from './audio.js';
/** براغي غطاء: تُلمس واحدًا واحدًا بالمفك. ترجع نقاط اللمس الباقية، وبعد آخرها يُنفَّذ then. */
export function screwer(G) {
  let key = null; const done = new Set();
  return (k, at, redraw, then) => {
    if (k !== key) { key = k; done.clear(); }
    return at.map((p, i) => !done.has(i) && { id: 'scr' + i, name: 'برغي', at: p, point: 1, hot: () => true, go() { if (G.busy) return; G.hand(1); G.work(p, 0.5); sfx('screw'); done.add(i); if (done.size === at.length) { key = null; then(); } else redraw(); } }).filter(Boolean);
  };
}
/** برغيا غطاءٍ عن يمين نقطته ويسارها. n: اتجاه وجه الغطاء [x, z]. */
export const pair = ([x, y, z], [a, b], d = 0.036) => [-d, d].map(s => [x + b * s, y, z - a * s]);
const COLORS = [0x7a4323, 0x1b1d20, 0x2a62c9, 0xd08a4a, 0x8c9096];
/** قطع أسلاك متناثرة. تُرمى حيث تقف، ولا يُسلَّم العمل نظيفًا حتى تُلتقط كلها. */
export function litter(G) {
  let bits = null, scene = null;
  const left = () => bits?.filter(b => b.visible).length || 0;
  const api = {
    get dropped() { return !!bits; }, left,
    first: () => 'bit' + bits.findIndex(b => b.visible),
    drop(w) {
      scene = w.S || w.W.S; const me = G.me, fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw), walls = w.K?.walls({});
      bits = COLORS.map((c, i) => {
        const side = (i - 2) * 0.2, far = 0.55 + (i % 2) * 0.22; let x = me.x + fx * far - fz * side, z = me.z + fz * far + fx * side; if (walls) [x, z] = w.K.push(x, z, walls, 0.16);
        const m = new T.Mesh(new T.TorusGeometry(0.045, 0.009, 8, 20, 3.6), new T.MeshStandardMaterial({ color: c, roughness: 0.4, emissive: c, emissiveIntensity: 0.25 }));
        m.position.set(x, (w.P.floor?.(x, z) || 0) + 0.015, z); m.rotation.set(-Math.PI / 2, 0, i * 1.7); scene.add(m); return m;
      });
    },
    remove() { for (const m of bits || []) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); } bits = null; },
    things: zoneAt => Object.fromEntries(COLORS.map((_, i) => ['bit' + i, {
      get z() { return bits ? zoneAt?.(bits[i].position.x, bits[i].position.z) || 0 : 0; }, f: [0, 1], big: 0.16, get mute() { return !bits?.[i].visible; },
      at: () => bits ? bits[i].position.toArray() : [0, -50, 0], text: () => 'التقط القطعة',
      go() { if (!bits?.[i].visible) return; bits[i].visible = false; sfx('swing'); const n = left(); G.tell(n ? `التقطتها. بقي ${n}.` : 'المكان نظيف.'); if (!n) G.hand(-1); G.show(); G.tools(); },
    }])),
  };
  return api;
}
