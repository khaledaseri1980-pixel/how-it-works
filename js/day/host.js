// أم ليلى داخل بيتها: تمشي حول الأثاث، وتلتفت إليك، وتفسح لك الطريق. منطق الحركة وحده، وشكلها في person.js.
import { sfx } from './audio.js';
export const WIDE = 0.5;
const near = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a));
/** p: الشخصية، K: أدوات المشي في بيتها، home: مكانها المعتاد {x, z, yaw}. */
export function walker(p, K, home) {
  const SPEED = p.gait?.speed ?? 1.15, pace = p.pace ?? 5.2;
  let way = null, face = home.yaw, ph = 0, amp = 0, done = null, stuck = 0; const o = p.G.position; o.set(home.x, 0, home.z); p.G.rotation.y = face;
  return {
    get x() { return o.x; }, get z() { return o.z; }, get moving() { return !!way; }, at: () => [o.x, 1.35, o.z],
    /** تقف فجأة في مكان، قبل أن تراها. */
    put(x, z, yaw) { way = null; o.set(x, 0, z); face = p.G.rotation.y = yaw; amp = 0; },
    /** تمشي إلى مكان ثم تلتفت إلى yaw. ends: يُنادى عند وصولها. */
    go(x, z, yaw, ends) { const q = K.path([o.x, o.z], [x, z], K.walls({})); done = ends || null; stuck = 0; if (!q || !q.length) { face = yaw; way = null; done?.(); done = null; return; } way = { q, yaw }; },
    turn(yaw) { if (!way) face = yaw; },
    /** me: موضعك إن كنت معها في البيت، فلا تمشي عبرك. */
    tick(dt, me) {
      let v = 0; if (way) { const [x, z] = way.q[0], dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), block = me && Math.hypot(me[0] - o.x, me[1] - o.z) < WIDE + 0.25 && (me[0] - o.x) * dx + (me[1] - o.z) * dz > 0; if (block && (stuck += dt) < 6) { /* تنتظر حتى تمر */ } else { v = Math.min(SPEED, d * 3 + 0.25); const s = Math.min(d, v * dt); if (d > 1e-4) { o.x += dx / d * s; o.z += dz / d * s; face = Math.atan2(dx, dz); } if (d - s < 0.04) { way.q.shift(); if (!way.q.length) { face = way.yaw; way = null; const f = done; done = null; f?.(); } } } }
      p.G.rotation.y += (near(p.G.rotation.y, face) - p.G.rotation.y) * (1 - Math.exp(-dt * 6)); const was = Math.floor(ph / Math.PI); amp += (Math.min(1, v / SPEED) - amp) * (1 - Math.exp(-dt * 8)); ph += dt * v * pace; if (amp < 0.02 && !v) ph = 0; p.stride(ph, amp); if (v && Math.floor(ph / Math.PI) !== was) sfx('soft', [o.x, 0.1, o.z]);
    },
    /** يبعدك عنها إن لاصقتها. */
    push(x, z, step) { const dx = x - o.x, dz = z - o.z, l = Math.hypot(dx, dz); if (l >= WIDE || l < 1e-4) return [x, z]; const k = WIDE - l; return step(x, z, dx / l * k - dz / l * k * 0.4, dz / l * k + dx / l * k * 0.4); },
  };
}
