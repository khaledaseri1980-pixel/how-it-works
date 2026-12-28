// بيت سعد كما يُلعب فيه: شقة flat.js بعد توسيع ممرها. تُزاح غرفة النوم والحمام وما على جدار الممر الغربي بمقدار WIDER، ويبقى غيرها مكانه.
import * as F from './flat.js';
import { WIDER } from './flat.js';
export * from './flat.js';
const X = x => x - WIDER, P = ([x, ...r]) => [X(x), ...r], pick = (o, ids, f) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, ids.includes(k) ? f(v) : v]));
export const DOORS = F.DOORS.map(d => d.z > 2 ? { ...d, hall: X(d.hall), room: X(d.room) } : d), BROOM = [X(F.BROOM[0]), F.BROOM[1], X(F.BROOM[2]), F.BROOM[3]];
export const WINS = F.WINS.map((q, i) => i === 3 ? { ...q, w: [X(q.w[0]), q.w[1], X(q.w[2]), q.w[3]] } : q), LAMPS = pick(F.LAMPS, ['bed', 'bath'], P);
export const SASH = pick(F.SASH, ['winBed'], o => ({ ...o, x: o.x.map(X), leaves: o.leaves.map(([a, b, h]) => [X(a), X(b), h]) })), SEATS = pick(F.SEATS, ['seatBed'], o => ({ ...o, at: P(o.at), to: P(o.to) }));
export const BOARD = { ...F.BOARD, x: X(F.BOARD.x) }, POINTS = pick(F.POINTS, ['bed', 'bath', 'swBed', 'swBath', 'board'], P);
export const SOLID = [...F.SOLID.map(([a, b, c, d]) => c <= -1.55 ? [X(a), b, X(c), d] : a <= -1.9 ? [X(a), b, c, d] : [a, b, c, d]), [-1.95 - WIDER, -4, -1.95, -0.12]], AREA = [-6.2 - WIDER, -3.1, 125, 86, 0.1];
export const zoneAt = (x, z) => F.zoneAt(x > X(-2.01) && x <= -2.01 ? -2 : x > -2.01 ? x : x + WIDER, z);
/** يزيح القطع المتصلة الواقعة على الجدار الغربي، وكل ما في غرفة النوم والحمام. */
export function build(k) {
  return F.build(k).map(p => {
    const n = p.p.length / 3; if (p.z > 2) { for (let i = 0; i < n; i++) p.p[i * 3] = X(p.p[i * 3]); } else if (p.z !== 2) {
      const up = Int32Array.from({ length: n }, (_, i) => i), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }; for (let i = 0; i < p.i.length; i += 3) { const a = root(p.i[i]); up[root(p.i[i + 1])] = a; up[root(p.i[i + 2])] = root(a); }
      const lo = new Map(), hi = new Map(); for (let i = 0; i < n; i++) { const r = root(i), x = p.p[i * 3]; lo.set(r, Math.min(lo.get(r) ?? 9, x)); hi.set(r, Math.max(hi.get(r) ?? -9, x)); } for (let i = 0; i < n; i++) { const r = root(i); if (lo.get(r) > -2.2 && hi.get(r) < -1.55) p.p[i * 3] = X(p.p[i * 3]); }
    }
    return p.at && (p.z > 2 || (p.z !== 2 && p.at[0] < -1.55)) ? { ...p, at: P(p.at) } : p;
  });
}
