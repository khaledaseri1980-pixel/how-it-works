// لوحة متحكم 5V: مدخل تماثلي 10 بت (0..1023) يقارنه البرنامج بحد فيشعل لمبة، ومخرج PWM يضبط شدتها.
import { $, choice, slider } from '../ui.js';
import { board, put, text } from './kit.js';

const L = [['s1', 'اقرأ حساس الضوء'], ['s2', 'هل القراءة أقل من الحد؟'], ['s3', 'نعم: أشعل اللمبة'], ['s4', 'لا: أطفئها']];
export default function () {
  const s = { light: 70, lim: 400, mode: 'onoff', slow: true };
  let t = 0, st = 0, rd = 716, out = 0;
  const el = board('لوحة متحكم موصولة بحساس ضوء ولمبة، وخطوات البرنامج', `
    <g data-part="sensor"><circle class="su" cx="74" cy="62" r="30" fill="#ffb52e"/><circle class="gap" cx="74" cy="164" r="26"/><path class="wire" d="M58 164h8l4 -12l8 24l4 -12h8"/><path class="wire" d="M100 164H196"/><text class="mid vv" x="20" y="222"></text></g>
    <g data-part="board"><rect x="196" y="40" width="240" height="180" rx="10" fill="light-dark(#0f6b73,#14545c)" stroke="var(--draw)" stroke-width="2"/><rect x="180" y="66" width="44" height="34" class="steel"/>${[...Array(9)].map((_, k) => `<rect x="${238 + k * 21}" y="48" width="11" height="11" fill="#111"/><rect x="${238 + k * 21}" y="202" width="11" height="11" fill="#111"/>`).join('')}</g>
    <g data-part="chip"><rect x="262" y="104" width="122" height="54" rx="4" fill="#1b222e" stroke="#cfd8e6" stroke-width="1.5"/><text class="ad" x="323" y="138" text-anchor="middle" style="fill:#fff;font-weight:700"></text></g>
    <g data-part="output"><path class="wire" d="M436 130H486M514 130H560"/><rect class="gap" x="486" y="119" width="28" height="22"/><circle class="gl2" cx="584" cy="130" r="44" fill="#ffd23a"/><path d="M566 142V122a18 18 0 0 1 36 0V142z" fill="#f2b632" stroke="var(--draw)" stroke-width="2"/><text class="mid pw" x="584" y="206" text-anchor="middle"></text></g>
    <g data-part="program">${L.map(([c, n], i) => `<rect class="gap ${c}" x="${i < 2 ? 60 : i === 2 ? 60 : 330}" y="${i < 2 ? 250 + i * 56 : 362}" width="${i < 2 ? 520 : 250}" height="42" rx="8"/><text class="t${i}" x="${i < 2 ? 320 : i === 2 ? 185 : 455}" y="${(i < 2 ? 250 + i * 56 : 362) + 28}" text-anchor="middle">${n}</text>`).join('')}</g>`);
  const cl = slider({ label: 'ضوء الغرفة', min: 0, max: 100, step: 5, value: s.light, format: v => v + ' %' }, v => { s.light = v; }), cm = slider({ label: 'الحد في البرنامج', min: 100, max: 900, step: 50, value: s.lim }, v => { s.lim = v; }), co = choice('طريقة الخرج', [['onoff', 'تشغيل وإطفاء'], ['pwm', 'تدرّج PWM']], s.mode, v => { s.mode = v; }), cs = choice('سرعة العرض', [[true, 'خطوة خطوة'], [false, 'سريع']], s.slow, v => { s.slow = v === 'true'; });
  return {
    el, controls: [cl, cm, co, cs],
    set(o) { Object.assign(s, o); cl.set(s.light); cm.set(s.lim); co.set(s.mode); cs.set(s.slow); },
    frame(dt) {
      t += dt; if (t > (s.slow ? 0.9 : 0.06)) { t = 0; if (st === 0) { rd = Math.round(s.light / 100 * 1023); st = 1; } else if (st === 1) st = rd < s.lim ? 2 : 3; else { out = st === 3 ? 0 : s.mode === 'onoff' ? 1 : Math.min(1, 0.1 + (s.lim - rd) / s.lim); st = 0; } }
      L.forEach(([c], i) => { $('.' + c, el).style.fill = st === i ? 'color-mix(in srgb,var(--or) 45%,var(--sheet))' : ''; });
      $('.su', el).style.opacity = 0.12 + s.light / 100 * 0.88; $('.gl2', el).style.opacity = out * 0.75;
      text(el, { '.vv': `${(s.light / 20).toFixed(1)} V`, '.ad': String(rd), '.pw': `${Math.round(out * 100)} %`, '.t1': `هل ${rd} أقل من ${s.lim}؟`, '.t2': s.mode === 'pwm' ? 'نعم: أضئ بقدر الظلام' : L[2][1] });
    },
  };
}
