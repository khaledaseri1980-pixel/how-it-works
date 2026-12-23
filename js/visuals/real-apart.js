// تفكيك جهاز داخل المشهد نفسه: مجمّع، ثم الأجزاء، ثم كل قطعة وحدها، مع أرقام تدل على الأسماء.
import { BUILD, layout, T } from '../lab/models3d/index.js';
import { fade } from './real-scenes.js';

export function apart(item) {
  const d = BUILD[item.id](), parts = layout(d.parts), g = new T.Group(), names = parts.map(p => item.parts[p.key]), ang = ([x, y, z]) => [Math.atan2(x, z), Math.atan2(y, Math.hypot(x, z))];
  const groups = parts.map((p, i) => { const h = new T.Group(); h.userData.k = String(i); h.add(...p.pieces); g.add(h); return h; }); let ex = 0, to = 0, pick = -1, tag = false; // tag: اختير بالضغط على رقمه، فتبقى الأرقام والزاوية كما هي
  const pos = (o, x) => { const { home, s1, s2 } = o.userData, a = Math.min(1, x * 2), b = Math.max(0, x * 2 - 1); return home.clone().addScaledVector(s1, a * (1 - b)).addScaledVector(s2, b); };
  const bounds = (list, x) => { const b = new T.Box3(); for (const o of list) b.union(o.userData.box.clone().translate(pos(o, x).sub(o.userData.home))); return b; };
  const o = {
    g, view: ang(d.view), c: [0, 0, 0], R: 1, live: true,
    ctl: [['in', 'التفكيك', [['0', 'مجمّع'], ['0.5', 'الأجزاء'], ['1', 'كل القطع']]], ['k', 'العنصر', [['', 'الكل'], ...names.map((n, i) => [String(i), `${i + 1}. ${n[0]}`])]]], init: { in: '0.5', k: '' },
    views: s => ang(+s.in && d.open || d.view),
    set(s) { to = +s.in; pick = s.k === '' ? -1 : +s.k; tag = !!s.tag && pick >= 0; groups.forEach((h, i) => fade(h, pick < 0 || pick === i ? 1 : tag ? 0.22 : 0.1)); const sp = bounds(pick < 0 || tag ? parts.flatMap(p => p.pieces) : parts[pick].pieces, to).getBoundingSphere(new T.Sphere()); o.c = sp.center.toArray(); o.R = Math.max(0.8, sp.radius * (pick < 0 || tag ? 0.95 : 1.6)); },
    tick(dt) { if (ex === to) return false; ex += (to - ex) * Math.min(1, dt * 7); if (Math.abs(to - ex) < 0.003 || dt >= 1) ex = to; parts.forEach(p => p.pieces.forEach(q => q.position.copy(pos(q, ex)))); return true; },
    labels: s => parts.map((p, i) => [pick === i && !tag ? names[i][0] : String(i + 1), () => bounds([p.pieces[0]], ex).getCenter(new T.Vector3()).toArray(), String(i)]).filter((_, i) => pick < 0 || tag ? to > 0 : pick === i),
    head: () => pick >= 0 ? `${pick + 1}. ${names[pick][0]}` : '',
    say: s => pick >= 0 ? names[pick][1] : `${item.title}: ${item.desc} ${to ? 'اضغط رقمًا على المجسم لترى بيانات قطعته.' : 'اختر «الأجزاء» ليتفكك.'}`,
  };
  return o;
}
