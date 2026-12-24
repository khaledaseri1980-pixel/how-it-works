// محاكي منطق المرحلات: يقرأ أعمدة المخطط، ويحسب أي ملف مغذّى، ويعدّ المؤقتات، ويحرّك الآلة.
/** عنصر المسار: اسم الجهاز، ونوع التماس. الشرطة المائلة بعد الاسم تعني NC. */
const tok = x => ({ n: x.replace('/', ''), nc: x.endsWith('/') });
/** "S1|K1 K2/" ← عناصر على التوالي، والعمود بينها يعني التوازي، و+ توالٍ داخل الفرع. */
export const parse = t => t.split(' ').filter(Boolean).map(g => g.split('|').map(b => b.split('+').map(tok)));
export const isOut = n => /^[KTYH]\d/.test(n);

export class Sim {
  constructor(def) {
    this.def = def; this.id = def.id; this.main = parse(def.main);
    this.rungs = def.rungs.map(([p, o, cap, top]) => ({ path: parse(p), outs: o.split(' '), cap, top: !!top }));
    this.outs = this.rungs.flatMap(r => r.outs); this.reset();
  }
  reset() { this.dev = {}; this.out = {}; this.tm = {}; this.t = 0; this.hist = []; this.w = structuredClone(this.def.w || {}); this.def.phys?.(this, 0); this.step(0.02); }
  closed({ n, nc }) { return !!(isOut(n) ? this.out[n] : this.dev[n]) !== nc; }
  pass(groups) { return groups.every(g => g.some(b => b.every(k => this.closed(k)))); }
  /** تغذية العمود: بعد كل عناصر الحماية، أو بعد قاطع التحكم وحده للمبة العطل. */
  feed(r) { return r.top ? this.pass(this.main.slice(0, 1)) : this.pass(this.main); }
  step(dt) {
    this.t += dt;
    for (const r of this.rungs) { const p = this.feed(r) && this.pass(r.path); for (const o of r.outs) this.out[o] = o[0] === 'T' ? this.timer(o, p, dt) : p; }
    this.def.phys?.(this, dt);
  }
  timer(n, p, dt) {
    const { on = 0, off = 0 } = this.def.timers[n], k = this.tm[n] ??= { up: 0, dn: off, p: false };
    k.p = p; if (p) { k.up += dt; k.dn = 0; } else { k.up = 0; k.dn += dt; }
    return p ? k.up >= on || (off > 0 && !!this.out[n]) : !!this.out[n] && k.dn < off;
  }
  /** المتبقي من العد بالثواني، أو صفر. */
  left(n) { const { on = 0, off = 0 } = this.def.timers[n], k = this.tm[n]; return !k ? 0 : k.p ? (this.out[n] ? 0 : Math.max(0, on - k.up)) : this.out[n] ? Math.max(0, off - k.dn) : 0; }
  run(s) { for (let i = 0; i < Math.round(s / 0.02); i++) this.step(0.02); return this; }
  press(n, s = 0.2) { this.dev[n] = true; this.run(s); this.dev[n] = false; return this.run(0.06); }
  key() { return JSON.stringify([this.dev, this.out]); }
}
/** المشروع المفتوح الآن، يقرؤه المشهد ثلاثي الأبعاد. */
export const live = { sim: null, touch: null };
