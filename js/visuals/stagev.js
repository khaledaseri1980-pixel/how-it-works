// المسرح: كابل واحد يحمل أرقامًا لكل الكشافات. والملعب: ضوء لا يجوز أن ينقطع.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const K = { red: [[255, 0, 0], [255, 0, 0], [255, 0, 0]], mix: [[0, 90, 255], [255, 150, 0], [230, 0, 160]], same: [[0, 90, 255], [255, 150, 0], [255, 150, 0]] }, X = [500, 330, 160], M = { red: ['أحمر كامل: القيمة 255', 'كل كشاف يقرأ ثلاث قنوات: أحمر وأخضر وأزرق'], mix: ['لكل كشاف عنوانه ولونه', 'كابل واحد يحمل 512 قناة بالتتابع'], same: ['كشافان بالعنوان 4', 'يقلد أحدهما الآخر، فغيّر عنوان الأخير'], stad: ['ملعب دولي: فوق 2000 لوكس', 'ضوء من أربع جهات، فلا ظل ثقيل للاعب'], fail: ['انقطع مصدر: تحول إلى الثاني', 'نصف الكشافات على كل مصدر، فلا ظلام'] };
export default function () {
  const s = { m: 'mix' }; let t = 0; const C = X.map(() => [0, 0, 0]);
  const el = board('إضاءة المسرح والملعب', `<g class="st"><rect x="20" y="16" width="600" height="262" rx="10" fill="#151a24"/><path d="M40 40H600" stroke="#8d949c" stroke-width="8"/><path d="M590 238V26H70" fill="none" stroke="#35d07a" stroke-width="4"/><g class="pk">${[0, 1, 2, 3].map(() => '<rect width="14" height="8" y="-4" x="-7" rx="2" fill="#fff"/>').join('')}</g>
    <g data-part="fix">${X.map((x, i) => `<path class="bm${i}" d="M${x - 14} 78L${x - 70} 246H${x + 70}L${x + 14} 78z" opacity=".62"/><rect x="${x - 26}" y="42" width="52" height="38" rx="8" fill="#5b6673" stroke="#dfe6ee" stroke-width="3"/>`).join('')}</g><g data-part="addr">${X.map((x, i) => `<text class="mid d${i}" x="${x}" y="69" text-anchor="middle" style="fill:#fff"></text>`).join('')}</g><path d="M40 250H600" stroke="#7a5a3a" stroke-width="12"/><g data-part="desk"><rect x="566" y="206" width="48" height="40" rx="5" fill="#f3c14b" stroke="#dfe6ee" stroke-width="3"/><path d="M577 214v24M590 214v24M603 214v24" stroke="#0e1a2e" stroke-width="4"/></g></g>
    <g class="sd"><rect x="20" y="16" width="600" height="262" rx="10" fill="#0f1a2c"/><path class="gs" d="M150 170H490L590 262H50z" fill="#2f9b57" stroke="#fff" stroke-width="4"/><path d="M320 170V262M280 216a40 14 0 1 0 80 0a40 14 0 1 0-80 0" fill="none" stroke="#fff" stroke-width="3"/><g data-part="mast">${[[80, 0], [220, 1], [420, 0], [560, 1]].map(([x, g]) => `<path class="g${g}" d="M${x - 26} 60L${x < 320 ? 150 : 270} 236H${x < 320 ? 370 : 490}L${x + 26} 60z" fill="#fff8d0"/><path d="M${x} 170V66" stroke="#8d949c" stroke-width="7"/><rect class="h${g}" x="${x - 34}" y="34" width="68" height="34" rx="4" stroke="#dfe6ee" stroke-width="3"/>`).join('')}</g></g>
    <text class="big m1" x="320" y="330" text-anchor="middle"></text><text class="mid m2" x="320" y="380" text-anchor="middle"></text>`);
  const c = choice('المشهد', [['red', 'أحمر'], ['mix', 'ألوان'], ['same', 'عنوان مكرر'], ['stad', 'ملعب'], ['fail', 'انقطاع مصدر']], s.m, v => { s.m = v; t = 0; }), P = [...el.querySelectorAll('.pk rect')];
  return {
    el, controls: [c], set(o) { Object.assign(s, o); c.set(s.m); t = 0; },
    frame(dt) {
      t += dt; const f = s.m === 'stad' || s.m === 'fail'; $('.st', el).style.display = f ? 'none' : ''; $('.sd', el).style.display = f ? '' : 'none';
      if (!f) { X.forEach((_, i) => { C[i] = C[i].map((v, j) => v + (K[s.m][i][j] - v) * Math.min(1, dt * 4)); $('.bm' + i, el).style.fill = `rgb(${C[i].map(Math.round).join()})`; }); P.forEach((p, i) => { const u = ((t * 0.5 + i / 4) % 1) * 732; p.setAttribute('transform', u < 212 ? `translate(590 ${238 - u}) rotate(90)` : `translate(${590 - (u - 212)} 26)`); }); } else for (const g of [0, 1]) { const o = s.m === 'fail' && g ? (t % 6 < 2.5 ? 0 : 1) : 1; $('.gs', el).style.opacity = 1; el.querySelectorAll('.g' + g).forEach(q => { q.style.opacity = o * 0.2; }); el.querySelectorAll('.h' + g).forEach(q => { q.style.fill = o ? '#fff3b0' : '#3a4048'; }); }
      text(el, { '.d0': '1', '.d1': '4', '.d2': s.m === 'same' ? '4' : '7', '.m1': M[s.m][0], '.m2': M[s.m][1] });
    },
  };
}
