// يبني دائرة اللمبة من قائمة إضافات. دالة خالصة بلا متصفح، لذلك تُختبر في Node.
export const ADDONS = [
  ['sw', 'مفتاح'], ['amp', 'أميتر'], ['volt', 'فولتميتر'], ['res', 'مقاومة'], ['ser', 'لمبة على التوالي'], ['par', 'لمبة على التوازي'], ['sw2', 'مفتاح لكل لمبة'],
  ['fuse', 'فيوز'], ['short', 'زر قصر'], ['diode', 'دايود'], ['cap', 'مكثف'], ['ac', 'مصدر متردد'], ['relay', 'ريليه'], ['motor', 'محرك بدل اللمبة'],
  ['btn', 'ضاغط تشغيل'], ['brk', 'قاطع'], ['ind', 'ملف'], ['led', 'لمبة LED'], ['buz', 'جرس'], ['heat', 'سخان'],
];
/** دائرة يسلّمها «ابدأ من هنا» إلى محاكي الدوائر ليعدّلها المستخدم بحرية. */
export const handoff = {};
/** يحذف التركيبات التي لا معنى لها: ما يلزمه شيء غير موجود، أو محرك مستمر على مصدر متردد. */
export function clean(list) {
  const o = new Set(list);
  if (!o.has('par')) o.delete('sw2');
  if (o.has('motor')) o.delete('ac');
  return ADDONS.map(a => a[0]).filter(k => o.has(k));
}
export function grow(list, { v = 12, r = 30, off } = {}) {
  const o = new Set(clean(list)), ac = o.has('ac'), parts = [], wires = [];
  parts.push(ac ? { id: 'V1', t: 'ac', p: [0, 0, 0, 4], v, f: 50, rint: 0.3 } : { id: 'V1', t: 'battery', p: [0, 0, 0, 4], v, rint: 0.3 });
  const line = [];
  if (o.has('relay')) line.push({ id: 'K1.1', t: 'contact', coil: 'K1' }); else if (o.has('sw')) line.push({ id: 'S1', t: 'switch', on: !off });
  if (o.has('btn')) line.push({ id: 'S4', t: 'button' });
  if (o.has('brk')) line.push({ id: 'Q1', t: 'breaker', in: o.has('cap') ? 16 : 6, on: true });
  if (o.has('fuse')) line.push({ id: 'F1', t: 'fuse', in: o.has('cap') ? 10 : 3 });
  if (o.has('amp')) line.push({ id: 'P1', t: 'ammeter' });
  if (o.has('res')) line.push({ id: 'R1', t: 'resistor', r });
  if (o.has('diode')) line.push({ id: 'D1', t: 'diode' });
  if (o.has('ind')) line.push({ id: 'L1', t: 'inductor', l: 0.05, r: 1 });
  if (o.has('ser')) line.push({ id: 'H2', t: 'lamp', v: 12, pw: 5 });
  // ثلاثة عناصر في الأعلى على الأقل، وما زاد يعود من الأسفل كي لا تتسع الدائرة
  const half = Math.max(3, Math.ceil(line.length / 2)), top = line.slice(0, half), low = line.slice(half), X = Math.max(3, top.length * 2 + 1);
  top.forEach((q, i) => parts.push({ ...q, p: [i * 2, 0, i * 2 + 2, 0] }));
  wires.push([top.length * 2, 0, X, 0]);
  low.forEach((q, i) => parts.push({ ...q, p: [X - i * 2, 4, X - i * 2 - 2, 4] }));
  wires.push([X - low.length * 2, 4, 0, 4]);
  let x = X;
  const next = (d = 2) => { x += d; wires.push([x - d, 0, x, 0], [x - d, 4, x, 4]); return x; };
  const lamp = (id, s) => { const load = o.has('motor') && id === 'H1' ? { id: 'M1', t: 'motor' } : { id, t: 'lamp', v: 12, pw: 5 };
    if (o.has('sw2')) parts.push({ id: s, t: 'switch', on: true, p: [x, 0, x, 2] }, { ...load, p: [x, 2, x, 4] }); else parts.push({ ...load, p: [x, 0, x, 4] }); };
  lamp('H1', 'S2');
  if (o.has('par')) { next(3); lamp('H3', 'S3'); }
  if (o.has('led')) { next(); parts.push({ id: 'R2', t: 'resistor', r: 1000, p: [x, 0, x, 2] }, { id: 'D2', t: 'led', p: [x, 2, x, 4] }); }
  if (o.has('buz')) parts.push({ id: 'B1', t: 'buzzer', p: [next(), 0, x, 4] });
  if (o.has('heat')) parts.push({ id: 'E1', t: 'heater', v: 12, pw: 18, p: [next(), 0, x, 4] });
  if (o.has('volt')) parts.push({ id: 'P2', t: 'voltmeter', p: [next(), 0, x, 4] });
  if (o.has('cap')) parts.push({ id: 'C1', t: 'capacitor', c: ac ? 0.0022 : 0.1, p: [next(), 0, x, 4] });
  if (o.has('short')) parts.push({ id: 'S9', t: 'button', p: [next(), 0, x, 4] });
  if (o.has('relay')) { parts.push({ id: 'V2', t: 'battery', v: 5, p: [-5, 0, -5, 4] }, { id: 'S1', t: 'switch', on: !off, p: [-5, 0, -3, 0] }, { id: 'K1', t: 'coil', r: 70, v: 5, p: [-3, 0, -3, 4] }); wires.push([-5, 4, -3, 4]); }
  const main = o.has('motor') ? 'M1' : 'H1';
  return { title: 'دائرتك', iref: 0.5, parts, wires, main,
    ...(ac ? { dt: 5e-5, speed: 0.012, scope: { win: 0.06, traces: [{ part: 'V1', q: 'u', label: 'المصدر', unit: 'V' }, { part: main, q: 'u', label: 'اللمبة', unit: 'V' }] } } : o.has('cap') ? { scope: { win: 8, traces: [{ part: main, q: 'u', label: 'جهد اللمبة', unit: 'V' }] } } : {}) };
}
