// داخل خلية الليثيوم: الأيونات تعبر الفاصل، والإلكترونات تمر في الدائرة الخارجية.
import { choice, make, slider } from '../ui.js';
import { flow, lamp, put, text } from './kit.js';

/** جهد تقريبي لخلية ليثيوم حسب نسبة الشحن. */
const ocv = q => 3 + 0.75 * (1 - Math.exp(-q * 9)) + 0.45 * q ** 1.4;
export default function () {
  const s = { mode: 'use', q: 70, c: 0.5 };
  let t = 0;
  const N = 14;
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="خلية ليثيوم: أيونات تعبر الفاصل وإلكترونات تمر في سلك خارجي">
    <g data-part="circuit"><path class="wire" d="M150 150V56H490V150"/><path class="wire dotflow ci cw" d=""/><g class="ld">${lamp(320, 56)}</g><g class="ch"><rect class="gap" x="284" y="32" width="72" height="48" rx="6"/><text class="sm" x="320" y="62" text-anchor="middle">شاحن</text></g></g>
    <g data-part="anode"><rect class="steel" x="110" y="150" width="90" height="190" rx="4"/>${[0, 1, 2, 3, 4].map(i => `<path class="wire" d="M122 ${172 + i * 36}H196"/>`).join('')}<text class="sm" x="155" y="362" text-anchor="middle">غرافيت −</text></g>
    <g data-part="cathode"><rect class="copper" x="440" y="150" width="90" height="190" rx="4"/>${[0, 1, 2, 3, 4].map(i => `<path class="wire" d="M444 ${172 + i * 36}H518"/>`).join('')}<text class="sm" x="485" y="362" text-anchor="middle">أكسيد +</text></g>
    <g data-part="separator"><rect class="gap" x="200" y="150" width="240" height="190"/><path class="wire" stroke-dasharray="7 7" d="M320 152V338"/></g>
    <g data-part="ions">${Array.from({ length: N }, () => '<circle class="ion" r="8" fill="#8d5bd6"/>').join('')}</g>
    <g data-part="level"><rect class="lcd" x="548" y="150" width="76" height="36" rx="4"/><text class="mid vv" x="586" y="175" text-anchor="middle" style="fill:#10233f"></text><rect class="gap" x="566" y="204" width="40" height="136" rx="4"/><rect class="lv" x="569" width="34" fill="var(--ok)"/></g>
    <text class="mid st" x="320" y="412" text-anchor="middle"></text></svg>`), ions = [...el.querySelectorAll('.ion')];
  const cm = choice('الحالة', [['use', 'تفريغ'], ['idle', 'مفصولة'], ['charge', 'شحن']], s.mode, v => { s.mode = v; }), cq = slider({ label: 'نسبة الشحن', min: 0, max: 100, step: 1, value: s.q, unit: '%' }, v => { s.q = v; }), cc = slider({ label: 'معدل التيار', min: 0.1, max: 2, step: 0.1, value: s.c, unit: 'C' }, v => { s.c = v; });
  return {
    el, controls: [cm, cq, cc],
    set(o) { Object.assign(s, o); cm.set(s.mode); cq.set(s.q); cc.set(s.c); },
    frame(dt) {
      const on = s.mode === 'use' ? (s.q > 0 ? 1 : 0) : s.mode === 'charge' ? (s.q < 100 ? -1 : 0) : 0, taper = s.mode === 'charge' && s.q > 80 ? (100 - s.q) / 20 : 1, c = s.c * Math.max(taper, 0.05);
      t += dt * on * (0.06 + c * 0.16);
      const inA = Math.round(s.q / 100 * N), move = on ? 4 : 0;
      ions.forEach((n, i) => {
        if (i < move) { const f = (((t + i / move) % 1) + 1) % 1; n.setAttribute('cx', 205 + f * 230); n.setAttribute('cy', 180 + i * 42 + 5 * Math.sin(f * 9 + i)); return; }
        const a = i < inA; n.setAttribute('cx', (a ? 134 : 460) + (i % 4) * 16); n.setAttribute('cy', 164 + (i % 5) * 36);
      });
      const v = Math.min(4.2, ocv(s.q / 100) - on * c * 0.12), h = 130 * s.q / 100;
      put(el, '.lv', { y: 337 - h, height: h }); put(el, '.cw', { d: on < 0 ? 'M490 150V56H150V150' : 'M150 150V56H490V150' });
      el.querySelector('.ld').style.display = s.mode === 'charge' ? 'none' : ''; el.querySelector('.ch').style.display = s.mode === 'charge' ? '' : 'none'; el.querySelector('.glow').style.opacity = on > 0 ? Math.min(0.9, 0.35 + c * 0.3) : 0;
      flow(el, Math.abs(t) * 160, !!on);
      text(el, { '.vv': v.toFixed(2) + ' V', '.st': s.mode === 'idle' ? 'لا طريق للإلكترونات، فتتوقف الأيونات أيضًا' : !on ? (s.mode === 'use' ? 'فارغة: دائرة الحماية تفصل' : 'ممتلئة: الشاحن يتوقف') : on > 0 ? `تفرغ خلال ${(60 / s.c) >= 60 ? (1 / s.c).toFixed(1) + ' h' : Math.round(60 / s.c) + ' min'} من الامتلاء` : taper < 1 ? 'الجهد ثابت 4.2 V والتيار يتناقص' : 'التيار ثابت والجهد يرتفع' });
    },
  };
}
