// الشبكة الكهربائية لبيوت «كهربائي الحي»: مصدر ولوحة وقواطع وأسلاك ووصلات ومفاتيح وأحمال، تُحل كلها دائرةً واحدة بمحرّك الموقع.
// العطل تغيير في الشبكة نفسها، وأجهزة القياس تقرأ منها. لا توجد نتيجة مكتوبة سلفًا لأي عطل. القيم فعّالة (RMS).
import { Circuit } from '../engine/solver.js';
export const VOLT = 230;
const CABLE = 0.15, JOINT = 0.01, GHOST = 2e7, LEAK = 0.03;   // أوم، وأمبير لقاطع التسرب

/** شبكة من عناصر أطرافها أسماء نقاط. كل نقطة لها عزل كبير إلى الأرضي، فالسلك المفصول يُقرأ صفرًا كما في الواقع. */
export class Net {
  constructor(parts, rcds = []) {
    this.names = [...new Set(['PE', ...parts.flatMap(p => [p.a, p.b])])]; this.at = new Map(this.names.map((n, i) => [n, [i, i * i]])); this.rcds = rcds; this.log = [];
    const P = p => ({ ...p, p: [...this.at.get(p.a), ...this.at.get(p.b)] });
    this.c = new Circuit({ dt: 0.02, parts: [...parts.map(P), ...this.names.slice(1).map(n => P({ id: 'z:' + n, t: 'resistor', r: GHOST, a: n, b: 'PE' }))] }); this.by = new Map(this.c.parts.map(p => [p.id, p])); this.settle();
  }
  part(id) { return this.by.get(id); }
  /** تيار العنصر بالأمبير، وجهده بالفولت. */
  amp(id) { return Math.abs(this.part(id).i); }
  volt(a, b = 'PE') { const n = x => this.c.volt[this.c.nodes.get(this.at.get(x).join())]; return Math.abs(n(a) - n(b)); }
  /** يحل الدائرة حتى تستقر: ما يفصل لحظيًا يفصل الآن (قصر أو تسرب). */
  settle() { for (let k = 0; k < 8; k++) { const was = this.log.length; this.tick(); if (this.log.length === was) return this; } return this; }
  tick() {
    const on = this.c.parts.filter(p => p.t === 'breaker' && p.on); this.c.step(); for (const p of on) if (!p.on) this.log.push(p.id);
    for (const r of this.rcds) { const l = this.part(r.l), n = this.part(r.n); if (l.on && n.on && Math.abs(l.i + n.i) > LEAK) { l.on = n.on = false; this.log.push(r.id); } }
  }
  /** يمرّ الوقت: الحمل الزائد يسخّن القاطع حتى يفصل. */
  run(sec) { for (let i = 0; i < sec / 0.02; i++) this.tick(); return this; }
}

/**
 * شبكة بيت. home: { circuits: [{ id, in }], loads: [{ id, on: دائرة, sw: مفتاح أو null, w: واط, lamp }] }
 * s: { br, sw } حالة القواطع والمفاتيح. faults: قائمة تغييرات:
 *   { t: 'burnt', at: حمل }                 لمبة محترقة أو جهاز مقطوع
 *   { t: 'open' | 'loose', at: وصلة, r }      سلك مفصول، أو مرتخٍ بمقاومة r
 *   { t: 'leak', at: نقطة, r }               تسرب إلى الأرضي
 *   { t: 'short', at: حمل }                 تلامس الفاز والنيوترال عند الحمل
 * أسماء الوصلات: ‎`<حمل>.in` قبل المفتاح، و`.out` بعده، و`.n` نيوترال الحمل. وأسماء النقاط: ‎`L:<حمل>` و`S:<حمل>` و`H:<حمل>` و`N:<حمل>`.
 */
export function house(home, s, faults = []) {
  const bad = (t, at) => faults.find(f => f.t === t && f.at === at), P = [], put = (id, t, a, b, o = {}) => P.push({ id, t, a, b, ...o });
  const joint = (id, a, b) => { const o = bad('open', id), l = bad('loose', id); put(id, 'resistor', a, b, { r: o ? 1e9 : l ? l.r : JOINT }); };
  put('grid', 'battery', 'L0', 'N0', { v: VOLT, rint: 0.3 }); put('bond', 'resistor', 'N0', 'PE', { r: 0.05 });
  put('main', 'breaker', 'L0', 'L1', { in: 63, on: s.br.main }); put('mainN', 'switch', 'N0', 'N1', { on: s.br.main });
  put('rcd', 'switch', 'L1', 'L2', { on: s.br.rcd }); put('rcdN', 'switch', 'N1', 'N2', { on: s.br.rcd });
  for (const c of home.circuits) put(c.id, 'breaker', 'L2', 'B:' + c.id, { in: c.in, on: !!s.br[c.id] });
  for (const d of home.loads) {
    const { id } = d; put(id + '.cable', 'resistor', 'B:' + d.on, 'L:' + id, { r: CABLE });
    joint(id + '.in', 'L:' + id, 'A:' + id); put(id + '.sw', 'switch', 'A:' + id, 'C:' + id, { on: d.sw == null || !!s.sw[d.sw] }); joint(id + '.out', 'C:' + id, 'S:' + id);
    put(id + '.up', 'resistor', 'S:' + id, 'H:' + id, { r: CABLE }); if (!bad('burnt', id)) put(id, 'lamp', 'H:' + id, 'N:' + id, { v: VOLT, pw: d.w });
    if (bad('short', id)) put(id + '.short', 'resistor', 'H:' + id, 'N:' + id, { r: 0.05 }); joint(id + '.n', 'N:' + id, 'R:' + id); put(id + '.back', 'resistor', 'R:' + id, 'N2', { r: CABLE });
  }
  for (const f of faults) if (f.t === 'leak') put('leak:' + f.at, 'resistor', f.at, 'PE', { r: f.r });
  return new Net(P, [{ id: 'rcd', l: 'rcd', n: 'rcdN' }]);
}
/** هل يعمل الحمل؟ إن وصله أكثر من ثلثي جهده. */
export const works = (net, id) => !!net.part(id) && net.volt('H:' + id, 'N:' + id) > VOLT * 0.67;

/* أجهزة القياس: تقرأ الشبكة، والجهاز التالف يكذب */
/** الفاحص الكهربائي بين نقطة ومرجع: يضيء فوق 50 فولت. */
export const tester = (net, a, b = 'PE', good = true) => good && net.volt(a, b) > 50;
export const meterV = (net, a, b) => Math.round(net.volt(a, b));
export const clamp = (net, id) => Math.round(net.amp(id) * 100) / 100;
/** مقاومة بين نقطتين. null إن كانت بينهما كهرباء: القياس عندها خطأ ويتلف الجهاز. */
export function meterR(net, a, b) {
  if (net.volt(a, b) > 1 || net.volt(a) > 1 || net.volt(b) > 1) return null;
  const parts = net.c.parts.filter(p => p.id !== 'grid' && p.id !== 'probe' && !p.id.startsWith('z:')).map(p => ({ ...p, s: undefined, els: undefined, a: net.names[p.p[0]], b: net.names[p.p[2]] })), q = new Net([...parts, { id: 'probe', t: 'battery', a, b, v: 1, rint: 1e-3 }]);
  const i = q.amp('probe'), r = i ? 1 / i : Infinity; return r > 1e6 ? Infinity : Math.round(r * 10) / 10;
}
