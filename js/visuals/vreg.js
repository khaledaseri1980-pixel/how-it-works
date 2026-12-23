// منظم خطي 5V بهبوط أدنى 2V. حرارته (Vin − Vout)·I، وحماية حرارية عند 150°C تعود عند 130.
import { $, choice, slider } from '../ui.js';
import { board, flow, lamp, put, text } from './kit.js';

export default function () {
  const s = { v: 12, i: 0.3, kind: 'lin', sink: false };
  let T = 25, off = false, t = 0;
  const el = board('منظم جهد بين مصدر وحمل، ومقياس حرارة، وعمودا الدخل والخرج', `
    <path class="wire" d="M66 120H226M334 120H520M520 196V250H66V120M280 176V250"/><path class="wire dotflow ci" d="M66 200V120H226M334 120H520V250H66"/>
    <g data-part="input"><path class="wire" d="M44 160H88M54 176H78"/><rect x="60" y="163" width="12" height="10" fill="var(--sheet)"/><text class="vi" x="96" y="176"></text></g>
    <g data-part="heatsink" class="hs">${[0, 1, 2, 3, 4, 5].map(k => `<rect class="steel" x="${222 + k * 20}" y="18" width="10" height="52"/>`).join('')}</g>
    <g data-part="regulator"><rect class="steel" x="236" y="54" width="88" height="24" rx="3"/><rect x="226" y="74" width="108" height="102" rx="6" fill="#262e3b" stroke="var(--draw)" stroke-width="2"/><rect class="hot" x="226" y="74" width="108" height="102" rx="6" fill="#f03a17"/><text class="nm" x="280" y="132" text-anchor="middle" style="fill:#fff;font-weight:700"></text></g>
    <g data-part="caps"><path class="wire" d="M176 120V170M176 180V250M158 170H194M158 180H194M392 120V170M392 180V250M374 170H410M374 180H410"/></g>
    <g data-part="load">${lamp(520, 170, '', 28)}<text class="vo" x="520" y="100" text-anchor="middle"></text></g>
    <g data-part="bars"><text class="sm" x="30" y="296">الدخل</text><rect x="110" y="280" width="400" height="20" rx="4" fill="var(--steel2)"/><rect class="b1" x="110" y="280" height="20" rx="4" fill="var(--blue)"/><text class="sm" x="30" y="328">الخرج</text><rect x="110" y="312" width="400" height="20" rx="4" fill="var(--steel2)"/><rect class="b2" x="110" y="312" height="20" rx="4" fill="var(--or)"/></g>
    <g data-part="heat"><text class="mid m1" x="30" y="372"></text><text class="mid m3" x="340" y="372"></text></g><text class="mid m2" x="30" y="412"></text>`);
  const cv = slider({ label: 'جهد الدخل', min: 4, max: 20, step: 1, value: s.v, unit: 'V' }, v => { s.v = v; }), ci = slider({ label: 'تيار الحمل', min: 0.1, max: 1, step: 0.1, value: s.i, unit: 'A' }, v => { s.i = v; }), ck = choice('النوع', [['lin', 'خطي'], ['sw', 'تبديلي']], s.kind, v => { s.kind = v; }), cs = choice('المشتت', [[false, 'بدونه'], [true, 'مركّب']], s.sink, v => { s.sink = v === 'true'; });
  return {
    el, controls: [cv, ci, ck, cs],
    set(o) { Object.assign(s, o); cv.set(s.v); ci.set(s.i); ck.set(s.kind); cs.set(s.sink); },
    frame(dt) {
      t += dt; const sw = s.kind === 'sw', vo = off ? 0 : sw ? (s.v >= 6 ? 5 : s.v - 1) : Math.min(5, Math.max(0, s.v - 2)), po = vo * s.i, pl = off ? 0 : sw ? po * 0.11 : (s.v - vo) * s.i, end = 25 + pl * (s.sink ? 12 : 55); T += (end - T) * Math.min(1, dt * 0.8);
      if (T > 150) off = true; else if (T < 130) off = false;
      flow(el, t * (10 + s.i * 60), !off); $('.hs', el).style.opacity = s.sink ? 1 : 0.12; $('.hot', el).style.opacity = Math.min(0.75, Math.max(0, (T - 45) / 140)); $('.lp .glow', el).style.opacity = (vo / 5) ** 2 * 0.85;
      put(el, '.b1', { width: s.v * 20 }); put(el, '.b2', { width: Math.max(1, vo * 20).toFixed(0) });
      text(el, { '.vi': `${s.v} V`, '.vo': `${vo.toFixed(1)} V`, '.nm': sw ? 'BUCK' : '7805', '.m1': `يضيع حرارة: ${pl.toFixed(1)} W`, '.m3': `حرارته: ${Math.round(T)} °C`, '.m2': off ? 'سخن كثيرًا ففصل نفسه حتى يبرد' : !sw && s.v < 7 || sw && s.v < 6 ? 'جهد الدخل قليل، فلا يستطيع أن يعطي 5 فولت' : `الكفاءة: ${Math.round(po / (po + pl) * 100)} %` });
    },
  };
}
