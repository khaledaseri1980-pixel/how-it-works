// مزود طاقة تبديلي (Flyback): تقويم، ثم تقطيع عالي التردد، ثم عزل، ثم تنعيم وتغذية راجعة تضبط نسبة التشغيل.
import { make, slider } from '../ui.js';
import { curve, put, sin, text } from './kit.js';

const B = [[8, 'rectifier', 'تقويم'], [170, 'switch', 'تقطيع'], [332, 'transformer', 'عزل وخفض'], [494, 'output', 'تنعيم']];

export default function () {
  const s = { vin: 230, load: 50 };
  let t = 0;
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="مراحل مزود طاقة تبديلي وشكل الجهد بعد كل مرحلة">
    <rect fill="var(--p0)" opacity=".07" x="0" y="14" width="400" height="286"/><rect fill="var(--p2)" opacity=".08" x="400" y="14" width="240" height="286"/><path stroke="var(--draw)" stroke-width="2" stroke-dasharray="8 7" d="M400 14V54M400 126V266"/><text class="sm" x="12" y="36">جهة الشبكة: خطر</text><text class="sm" x="628" y="36" text-anchor="end">جهة الخرج: معزولة</text>
    ${B.map(([x, k, n], i) => `<path class="wire" d="M${x - 8} 90h8M${x + 138} 90h16"/><g data-part="${k}"><rect class="gap" x="${x}" y="54" width="138" height="72" rx="8"/><text x="${x + 69}" y="97" text-anchor="middle">${n}</text></g><g data-part="${k}"><path class="ax" stroke="var(--rule)" stroke-width="2" d="M${x} 228h138"/><path class="s${i}" fill="none" stroke="${i < 2 ? 'var(--p0)' : 'var(--p2)'}" stroke-width="3"/><text class="sm v${i}" x="${x + 69}" y="286" text-anchor="middle"></text></g>`).join('')}
    <g data-part="feedback"><path class="wire" d="M563 126V150M563 300V346H420M300 346H239V300" stroke-dasharray="6 5"/><rect class="gap" x="300" y="318" width="120" height="56" rx="8"/><path stroke="var(--or)" stroke-width="3" d="M328 334v24M328 346l18 -10v20zM352 340l16 -6M352 350l16 -6M386 334v24M386 340l14 -8M386 352l14 8"/><text class="sm" x="360" y="400" text-anchor="middle">تغذية راجعة عبر عازل ضوئي</text></g>
    <text class="big dd" x="20" y="410"></text><text class="big vo" x="500" y="410"></text></svg>`);
  const sv = slider({ label: 'جهد المأخذ', min: 100, max: 240, step: 5, value: s.vin, unit: 'V' }, v => { s.vin = v; });
  const sl = slider({ label: 'الحمل', min: 0, max: 100, step: 5, value: s.load, format: v => v + ' %' }, v => { s.load = v; });
  return {
    el, controls: [sv, sl],
    set(o) { Object.assign(s, o); sv.set(s.vin); sl.set(s.load); },
    frame(dt) {
      t = (t + dt * 0.4) % 1;
      const vb = s.vin * 1.414 - 2, D = (0.45 * 110 / vb) * (0.8 + s.load / 100 * 0.4), I = s.load / 100 * 3, k = vb / 340, rip = 0.05 + s.load / 700;
      put(el, '.s0', { d: curve(8, 228, 138, 62 * k, u => { const p = Math.abs(sin((u + t) * Math.PI * 3)), r = 1 - rip * (((u + t) * 3 + 0.5) % 1); return Math.max(p, r); }) });
      const sq = u => ((u + t * 0.5) * 6 % 1) < D ? 1 : 0;
      put(el, '.s1', { d: curve(170, 228, 138, 62 * k, sq, 280) }); put(el, '.s2', { d: curve(332, 228, 138, 1, u => sq(u) ? -34 * k : 26, 280) });
      put(el, '.s3', { d: curve(494, 228, 138, 34, u => 1 + 0.02 * sin(u * 38 + t * 19)) });
      text(el, { '.v0': `${Math.round(vb)} V DC`, '.v1': 'نحو 100 kHz', '.v2': 'نبضات منخفضة', '.v3': `${I.toFixed(1)} A`, '.dd': `D = ${(D * 100).toFixed(0)} %`, '.vo': '12.0 V' });
    },
  };
}
