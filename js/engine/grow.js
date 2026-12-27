// يبني دائرة اللمبة من قائمة إضافات. دالة خالصة بلا متصفح، لذلك تُختبر في Node.
export const ADDONS = [
  ['sw', 'مفتاح'], ['amp', 'أميتر'], ['volt', 'فولتميتر'], ['res', 'مقاومة'], ['ser', 'لمبة على التوالي'], ['par', 'لمبة على التوازي'], ['sw2', 'مفتاح لكل لمبة'],
  ['fuse', 'فيوز'], ['short', 'زر قصر'], ['diode', 'دايود'], ['cap', 'مكثف'], ['ac', 'مصدر متردد'], ['relay', 'ريليه'], ['motor', 'محرك بدل اللمبة'],
  ['btn', 'ضاغط تشغيل'], ['brk', 'قاطع'], ['ind', 'ملف'], ['led', 'لمبة LED'], ['buz', 'جرس'], ['heat', 'سخان'],
  ['stop', 'ضاغط إيقاف'], ['fan', 'محرك على التوازي'],
];
/** العناصر التي يصح تكرارها، وأقصى عدد لكل منها. */
export const MAX = { ser: 4, par: 4, res: 4, led: 4, buz: 3, heat: 3, fan: 3, cap: 3, ind: 3, diode: 3 };
/** دائرة يسلّمها «ابدأ من هنا» إلى محاكي الدوائر ليعدّلها المستخدم بحرية. */
export const handoff = {};
/** يحذف التركيبات التي لا معنى لها: ما يلزمه شيء غير موجود، أو محرك مستمر على مصدر متردد. */
export function clean(list) {
  const o = new Set(list);
  if (!o.has('par')) o.delete('sw2');
  if (o.has('motor')) o.delete('ac');
  return ADDONS.map(a => a[0]).filter(k => o.has(k));
}
export function grow(list, { v = 12, r = 30, off, n = {} } = {}) {
  const o = new Set(clean(list)), ac = o.has('ac'), parts = [], wires = [];
  const count = k => o.has(k) ? Math.min(MAX[k] || 1, Math.max(1, n[k] | 0)) : 0;
  // الأول يحتفظ باسمه المعتاد، وما بعده يُرقّم من 11 كي لا يتكرر اسم
  const used = {}, many = (k, first, make) => { for (let i = 0; i < count(k); i++) make(i ? first.map(id => id[0] + (used[id[0]] = (used[id[0]] || 10) + 1)) : first); };
  parts.push(ac ? { id: 'V1', t: 'ac', p: [0, 0, 0, 4], v, f: 50, rint: 0.3 } : { id: 'V1', t: 'battery', p: [0, 0, 0, 4], v, rint: 0.3 });
  const line = [];
  if (o.has('relay')) line.push({ id: 'K1.1', t: 'contact', coil: 'K1' }); else if (o.has('sw')) line.push({ id: 'S1', t: 'switch', on: !off });
  if (o.has('stop')) line.push({ id: 'S5', t: 'button', nc: true });
  if (o.has('btn')) line.push({ id: 'S4', t: 'button' });
  if (o.has('brk')) line.push({ id: 'Q1', t: 'breaker', in: o.has('cap') ? 16 : 6, on: true });
  if (o.has('fuse')) line.push({ id: 'F1', t: 'fuse', in: o.has('cap') ? 10 : 3 });
  if (o.has('amp')) line.push({ id: 'P1', t: 'ammeter' });
  many('res', ['R1'], ([id]) => line.push({ id, t: 'resistor', r }));
  many('diode', ['D1'], ([id]) => line.push({ id, t: 'diode' }));
  many('ind', ['L1'], ([id]) => line.push({ id, t: 'inductor', l: 0.05, r: 1 }));
  many('ser', ['H2'], ([id]) => line.push({ id, t: 'lamp', v: 12, pw: 5 }));
  // ثلاثة عناصر في الأعلى على الأقل، وما زاد يعود من الأسفل كي لا تتسع الدائرة
  const half = Math.max(3, Math.ceil(line.length / 2)), top = line.slice(0, half), low = line.slice(half), X = Math.max(3, top.length * 2 + 1);
  top.forEach((q, i) => parts.push({ ...q, p: [i * 2, 0, i * 2 + 2, 0] }));
  wires.push([top.length * 2, 0, X, 0]);
  // الصف السفلي يبتعد خانة عن أول فرع كي لا يتداخل معه
  const end = low.length ? X - 1 : X;
  if (low.length) wires.push([X, 4, end, 4]);
  low.forEach((q, i) => parts.push({ ...q, p: [end - i * 2, 4, end - i * 2 - 2, 4] }));
  if (end - low.length * 2 > 0) wires.push([end - low.length * 2, 4, 0, 4]);
  let x = X;
  const next = (d = 2) => { x += d; wires.push([x - d, 0, x, 0], [x - d, 4, x, 4]); return x; };
  const lamp = (id, s) => { const load = o.has('motor') && id === 'H1' ? { id: 'M1', t: 'motor' } : { id, t: 'lamp', v: 12, pw: 5 };
    if (o.has('sw2')) parts.push({ id: s, t: 'switch', on: true, p: [x, 0, x, 2] }, { ...load, p: [x, 2, x, 4] }); else parts.push({ ...load, p: [x, 0, x, 4] }); };
  lamp('H1', 'S2');
  many('par', ['H3', 'S3'], ([id, s]) => { next(3); lamp(id, s); });
  many('led', ['R2', 'D2'], ([rl, d]) => { next(); parts.push({ id: rl, t: 'resistor', r: 1000, p: [x, 0, x, 2] }, { id: d, t: 'led', p: [x, 2, x, 4] }); });
  many('buz', ['B1'], ([id]) => parts.push({ id, t: 'buzzer', p: [next(), 0, x, 4] }));
  many('heat', ['E1'], ([id]) => parts.push({ id, t: 'heater', v: 12, pw: 18, p: [next(), 0, x, 4] }));
  many('fan', ['M2'], ([id]) => parts.push({ id, t: 'motor', p: [next(), 0, x, 4] }));
  if (o.has('volt')) parts.push({ id: 'P2', t: 'voltmeter', p: [next(), 0, x, 4] });
  many('cap', ['C1'], ([id]) => parts.push({ id, t: 'capacitor', c: ac ? 0.0022 : 0.1, p: [next(), 0, x, 4] }));
  if (o.has('short')) parts.push({ id: 'S9', t: 'button', p: [next(), 0, x, 4] });
  if (o.has('relay')) { parts.push({ id: 'V2', t: 'battery', v: 5, p: [-5, 0, -5, 4] }, { id: 'S1', t: 'switch', on: !off, p: [-5, 0, -3, 0] }, { id: 'K1', t: 'coil', r: 70, v: 5, p: [-3, 0, -3, 4] }); wires.push([-5, 4, -3, 4]); }
  const main = o.has('motor') ? 'M1' : 'H1';
  return { title: 'دائرتك', iref: 0.5, parts, wires, main,
    ...(ac ? { dt: 5e-5, speed: 0.012, scope: { win: 0.06, traces: [{ part: 'V1', q: 'u', label: 'المصدر', unit: 'V' }, { part: main, q: 'u', label: 'اللمبة', unit: 'V' }] } } : o.has('cap') ? { scope: { win: 8, traces: [{ part: main, q: 'u', label: 'جهد اللمبة', unit: 'V' }] } } : {}) };
}
