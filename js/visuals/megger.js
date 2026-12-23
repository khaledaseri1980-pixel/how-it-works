// فاحص عازلية: جهد مستمر عالٍ بين الموصل والهيكل. القراءة ترتفع مع الاستقطاب في العزل السليم وتثبت في الرطب.
import { $, choice, fmt, make } from '../ui.js';
import { curve, flow, put, text } from './kit.js';

const K = { good: { r: 400e6, pi: 3 }, wet: { r: 1.5e6, pi: 1.1 }, bad: { r: 2e4, pi: 1 } }, G = { x: 350, y: 396, w: 260, h: 130 };

export default function () {
  const s = { st: 'good', v: 500 };
  let e = 0, t = 0;
  // الزمن: 10 دقائق تُعرض في 10 ثوانٍ
  const R = m => { const k = K[s.st]; return k.r * (0.45 + 0.55 * Math.min(1, m)) * (1 + (k.pi - 1) * Math.max(0, 1 - Math.exp(-(m - 1) / 3)) / 0.95 * (m > 1)); };
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="فاحص عازلية موصول بين ملف محرك وهيكله">
    <g data-part="tester"><rect class="frame" x="20" y="30" width="220" height="180" rx="14"/><rect class="lcd" x="38" y="48" width="184" height="72" rx="5"/><text class="lc" x="130" y="94" text-anchor="middle" style="fill:#10233f;font-size:26px;font-weight:600"></text><text class="onnavy vt" x="130" y="154" text-anchor="middle"></text><circle class="term" cx="70" cy="188" r="9" style="fill:var(--p0)"/><circle class="term" cx="190" cy="188" r="9" style="fill:#111"/></g>
    <g data-part="conductor"><rect class="copper" x="350" y="84" width="230" height="36" rx="6"/><text class="sm" x="465" y="74" text-anchor="middle">الموصل</text></g>
    <g data-part="insulation"><rect x="350" y="120" width="230" height="46" class="ins" fill="var(--or)" opacity=".35"/><g class="lk" stroke="var(--p0)" stroke-width="4"><path class="wire dotflow ci" d="M465 120V166"/></g></g>
    <g data-part="frame"><rect class="steel" x="330" y="166" width="270" height="36"/><text class="sm" x="465" y="224" text-anchor="middle">الهيكل المؤرض</text></g>
    <g data-part="leads"><path fill="none" stroke="var(--p0)" stroke-width="4" d="M70 197V240H290V102H350"/><path fill="none" stroke="var(--draw)" stroke-width="4" d="M190 197V222H308V184H330"/></g>
    <g data-part="curve" class="graph"><path class="ax" d="M${G.x} ${G.y - G.h - 10}V${G.y}H${G.x + G.w + 8}"/><path class="crv"/><circle class="pt" r="7"/><text x="${G.x - 8}" y="${G.y - G.h}" text-anchor="end">R</text>${[0, 1, 5, 10].map(m => `<text class="sm" x="${G.x + m / 10 * G.w}" y="${G.y + 26}" text-anchor="middle">${m}</text>`).join('')}<text class="sm" x="${G.x - 12}" y="${G.y + 26}" text-anchor="end">دقيقة</text></g>
    <text class="mid il" x="20" y="300"></text><text class="mid pi" x="20" y="334"></text><text class="big vd" x="20" y="380"></text></svg>`);
  const cs = choice('حالة العزل', [['good', 'سليم'], ['wet', 'رطب'], ['bad', 'تالف']], s.st, v => { s.st = v; e = 0; });
  const cv = choice('جهد الفحص', [[250, '250V'], [500, '500V'], [1000, '1000V']], s.v, v => { s.v = +v; e = 0; });
  return {
    el, controls: [cs, cv],
    set(o) { const { end, ...r } = o; Object.assign(s, r); e = end ? 10 : 0; cs.set(s.st); cv.set(s.v); },
    frame(dt) {
      t += dt; e = Math.min(10, e + dt); const r = R(e), top = R(10) * 1.1, p = R(10) / R(1);
      put(el, '.crv', { d: curve(G.x, G.y, G.w * Math.max(0.001, e / 10), G.h, u => R(u * e) / top, 80) }); put(el, '.pt', { cx: G.x + e / 10 * G.w, cy: G.y - G.h * r / top });
      const i = Math.min(s.v / r, 1e-3); flow(el, t * Math.min(90, 12 + i * 4000), i > 5e-6);
      $('.ins', el).style.fill = { good: '', wet: 'var(--blue)', bad: '#4a2a1a' }[s.st]; $('.ins', el).style.opacity = s.st === 'bad' ? 0.8 : 0.35;
      text(el, { '.lc': r > 999e6 ? (r / 1e9).toFixed(2) + ' GΩ' : fmt(r, 'Ω'), '.vt': `${Math.min(s.v, Math.round(1e-3 * r))} V DC`, '.il': 'I = ' + fmt(i, 'A'), '.pi': e >= 10 ? `PI = ${p.toFixed(1)}` : 'PI = …', '.vd': { good: 'سليم', wet: 'رطوبة أو اتساخ', bad: 'غير مقبول' }[s.st] });
    },
  };
}
