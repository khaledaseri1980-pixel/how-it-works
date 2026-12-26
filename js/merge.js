// دمج تقدّم الجهاز مع تقدّم الحساب. base: آخر نسخة اتفق عليها الاثنان، وبها يُعرف المحذوف من الجديد.
const strs = (l, n) => (Array.isArray(l) ? l : []).filter(x => typeof x === 'string').slice(0, n), MAX = { fav: 500, done: 1000, games: 200 };
export function merge(near, far, base) {
  const out = {};
  for (const [k, n] of Object.entries(MAX)) {
    const a = strs(near?.[k], n), b = strs(far?.[k], n), o = new Set(base ? strs(base[k], n) : []);
    out[k] = [...new Set([...b, ...a])].filter(x => !(o.has(x) && (!a.includes(x) || !b.includes(x)) && far)).slice(0, n);
  }
  const g = near?.goal ?? null, f = far?.goal ?? null; out.goal = far && base ? (g === (base.goal ?? null) ? f : g) : g ?? f;
  return out;
}
