// مرشحات RC من الرتبة الأولى، ودائرة RLC على التوالي نأخذ خرجها من R.
import { $, choice, slider } from '../ui.js';
import { TAU, board, curve, put, sin, text } from './kit.js';

const L = 0.01, F = u => 100 * 1000 ** u, hz = f => f >= 1000 ? `${(f / 1000).toFixed(f < 10000 ? 1 : 0)} kHz` : `${Math.round(f)} Hz`;
export default function () {
  const s = { m: 'band', u: 0.4, c: 100, r: 20 };
  let t = 0;
  const f0 = () => s.m === 'band' ? 1 / (TAU * Math.sqrt(L * s.c * 1e-9)) : 1 / (TAU * 1000 * s.c * 1e-9), H = f => { const k = f / f0(); if (s.m === 'low') return 1 / Math.hypot(1, k); if (s.m === 'high') return k / Math.hypot(1, k); const Q = Math.sqrt(L / (s.c * 1e-9)) / s.r; return 1 / Math.hypot(1, Q * (k - 1 / k)); };
  const X = 50, W = 550, Y = 200, Hh = 150;
  const el = board('منحنى استجابة المرشح ونقطة التردد الحالي وموجتا الدخل والخرج', `
    <g data-part="curve"><path class="ax" d="M${X} 36V${Y}H${X + W}"/><path class="ar" fill="var(--or)" opacity=".18"/><path class="w cu" stroke="var(--or)"/>${[100, 1000, 10000, 100000].map((f, i) => `<text class="sm" x="${Math.min(X + W - 20, Math.max(X + 18, X + W * i / 3))}" y="${Y + 24}" text-anchor="middle">${['100', '1k', '10k', '100k'][i]}</text>`).join('')}</g>
    <g data-part="f0"><path class="fl" stroke="var(--ok)" stroke-width="3" stroke-dasharray="6 6"/><text class="mid ft" y="28" text-anchor="middle"></text></g>
    <g data-part="dot"><path class="dl" stroke="var(--draw)" stroke-width="2"/><circle class="dd" r="10" fill="var(--blue)" stroke="#fff" stroke-width="3"/></g>
    <g data-part="input"><rect class="gap" x="50" y="244" width="250" height="110" rx="8"/><path class="w wi" stroke="var(--blue)"/><text class="mid" x="175" y="382" text-anchor="middle">الدخل</text></g>
    <g data-part="output"><rect class="gap" x="350" y="244" width="250" height="110" rx="8"/><path class="w wo" stroke="var(--or)"/><text class="mid ot" x="475" y="382" text-anchor="middle"></text></g><text class="mid st" x="320" y="420" text-anchor="middle"></text>`);
  const cm = choice('النوع', [['band', 'رنين'], ['low', 'يمرر المنخفض'], ['high', 'يمرر العالي']], s.m, v => { s.m = v; }), cu = slider({ label: 'تردد الدخل', min: 0, max: 1, step: 0.01, value: s.u, format: v => hz(F(v)) }, v => { s.u = v; }), cc = slider({ label: 'المكثف', min: 10, max: 1000, step: 10, value: s.c, format: v => v + ' nF' }, v => { s.c = v; }), cr = slider({ label: 'مقاومة الرنين', min: 10, max: 300, step: 10, value: s.r, format: v => v + ' Ω' }, v => { s.r = v; });
  return {
    el, controls: [cm, cu, cc, cr],
    set(o) { Object.assign(s, o); cm.set(s.m); cu.set(s.u); cc.set(s.c); cr.set(s.r); },
    frame(dt) {
      t += dt; const h = H(F(s.u)), d = curve(X, Y, W, Hh, u => H(F(u)), 200), x = X + W * s.u, y = Y - Hh * h, x0 = X + W * Math.log10(f0() / 100) / 3, n = 1.5 + s.u * 5;
      put(el, '.cu', { d }); put(el, '.ar', { d: d + `L${X + W} ${Y}L${X} ${Y}z` }); put(el, '.fl', { d: `M${x0} 40V${Y}` }); put(el, '.ft', { x: Math.max(X + 70, Math.min(X + W - 70, x0)) }); put(el, '.dl', { d: `M${x} ${y}V${Y}` }); put(el, '.dd', { cx: x, cy: y });
      put(el, '.wi', { d: curve(56, 299, 238, 44, u => sin(u * n * TAU - t * 5), 120) }); put(el, '.wo', { d: curve(356, 299, 238, 44, u => h * sin(u * n * TAU - t * 5), 120) });
      text(el, { '.ft': `${s.m === 'band' ? 'الرنين' : 'القطع'} ${hz(f0())}`, '.ot': `الخرج ${Math.round(h * 100)} %`, '.st': h > 0.9 ? 'يمر كاملًا تقريبًا' : h > 0.5 ? 'يمر ضعيفًا' : 'محجوب' });
    },
  };
}
