// محوّل: ‏V2 = V1·N2/N1 وتيار الابتدائي يتبع الثانوي. المصدر المستمر لا يولّد جهدًا في الثانوي.
import { $, choice, fmt, make, slider } from '../ui.js';
import { RAD, flow, lamp, put, sin, text } from './kit.js';

export default function () {
  const s = { src: 'ac', n1: 460, n2: 48, load: 60 };
  let t = 0;
  const coil = (x, n, c) => { const k = Math.max(3, Math.min(14, Math.round(Math.sqrt(n) / 1.7))), h = 184 / k; return Array.from({ length: k }, (_, i) => `<path class="cu ${c}" d="M${x - 36} ${128 + i * h + h * 0.25}Q${x} ${128 + i * h + h * 0.7} ${x + 36} ${128 + i * h + h * 0.6}"/>`).join(''); };
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="محوّل بقلب حديدي وملفين ابتدائي وثانوي">
    <g data-part="core"><path class="core" fill-rule="evenodd" d="M170 70H470V370H170zM228 128V312H412V128z"/></g>
    <g data-part="flux"><rect class="fx" x="199" y="99" width="242" height="242" rx="16" fill="none" stroke="var(--blue)" stroke-width="7" stroke-dasharray="18 14"/></g>
    <g data-part="primary"><g class="c1" fill="none" stroke="var(--copper)" stroke-width="7" stroke-linecap="round"></g><path class="wire" d="M30 136H163M30 312H163"/><path class="wire dotflow ci" d="M30 136H163M163 312H30"/><circle class="gap" cx="30" cy="224" r="24"/><path class="wire" d="M30 136V200M30 248V312"/><path class="sy" fill="none" stroke="var(--draw)" stroke-width="3"/></g>
    <g data-part="secondary"><g class="c2" fill="none" stroke="var(--copper)" stroke-width="7" stroke-linecap="round"></g><path class="wire" d="M477 136H590V194M590 254V312H477"/><path class="wire dotflow no" d="M477 136H590V194M590 254V312H477"/></g>
    <g data-part="load">${lamp(590, 224, 'out', 30)}</g>
    <text class="mid v1" x="20" y="36"></text><text class="mid i1" x="20" y="66"></text><text class="mid v2" x="490" y="36"></text><text class="mid i2" x="490" y="66"></text><text class="t1" x="199" y="404" text-anchor="middle"></text><text class="t2" x="441" y="404" text-anchor="middle"></text><text class="mid st" x="320" y="36" text-anchor="middle"></text></svg>`);
  const cs = choice('المصدر', [['ac', 'متردد 230V'], ['dc', 'مستمر 12V']], s.src, v => { s.src = v; });
  const s1 = slider({ label: 'لفات الابتدائي N1', min: 230, max: 920, step: 10, value: s.n1 }, v => { s.n1 = v; });
  const s2 = slider({ label: 'لفات الثانوي N2', min: 24, max: 920, step: 2, value: s.n2 }, v => { s.n2 = v; });
  const sl = slider({ label: 'قدرة الحمل', min: 0, max: 100, step: 5, value: s.load, unit: 'VA' }, v => { s.load = v; });
  return {
    el, controls: [cs, s1, s2, sl],
    set(o) { Object.assign(s, o); cs.set(s.src); s1.set(s.n1); s2.set(s.n2); sl.set(s.load); },
    frame(dt) {
      t += dt; const ac = s.src === 'ac', V2 = ac ? 230 * s.n2 / s.n1 : 0, I2 = V2 ? s.load / V2 : 0, I1 = ac ? s.load / 230 + 0.03 * 460 / s.n1 : 12 / (6 * s.n1 / 460);
      if (el.a !== s.n1) { el.a = s.n1; $('.c1', el).innerHTML = coil(199, s.n1, ''); } if (el.b !== s.n2) { el.b = s.n2; $('.c2', el).innerHTML = coil(441, s.n2, ''); }
      const w = t * 200 * RAD, fx = $('.fx', el); fx.style.strokeDashoffset = ac ? (sin(w) * 60).toFixed(1) : 0; fx.style.opacity = ac ? (0.2 + 0.75 * Math.abs(sin(w))).toFixed(2) : 0.8;
      put(el, '.sy', { d: ac ? 'M17 224q6.500 -14 13 0t13 0' : 'M18 218H42M18 230h7M27 230h7M36 230h6' });
      flow(el, ac ? sin(w) * 30 : t * 60, I1 > 0); el.style.setProperty('--ph', (-sin(w) * 30).toFixed(1)); el.classList.toggle('on-no', I2 > 0);
      $('.out .glow', el).style.opacity = I2 ? 0.2 + s.load / 130 : 0;
      text(el, { '.v1': `V1 = ${ac ? 230 : 12} V`, '.i1': 'I1 = ' + fmt(I1, 'A'), '.v2': 'V2 = ' + fmt(V2, 'V'), '.i2': 'I2 = ' + fmt(I2, 'A'), '.t1': `N1 = ${s.n1}`, '.t2': `N2 = ${s.n2}`, '.st': ac ? (V2 > 231 ? 'رافع' : V2 < 229 ? 'خافض' : 'عازل') : 'مجال ثابت: لا تحويل' });
    },
  };
}
