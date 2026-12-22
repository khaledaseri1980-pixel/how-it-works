// شروط التجارب: [عنصر، كمية، أدنى، أعلى] للأرقام، أو [عنصر، كمية، قيمة] للحالات، أو [عنصر، كمية، "=عنصر"، تفاوت نسبي].
export function met(c, list = []) {
  return list.every(([id, q, a, b]) => {
    const p = c.part(id);
    if (q === 'coil') return c.coilOn(id) === a;
    if (q === 'blown' || q === 'burnt' || q === 'pressed') return !!p.s[q] === a;
    if (typeof a === 'boolean') return !!p[q] === a;
    const v = q === 'avg' ? Math.abs(p.rms?.avg ?? 0) : q === 'v' || q === 'r' ? p[q] : Math.abs(p[q]);
    if (typeof a === 'string') { const o = Math.abs(c.part(a.slice(1))[q]); return Math.abs(v - o) <= b * Math.max(v, o); }
    return v >= a && v <= b;
  });
}
