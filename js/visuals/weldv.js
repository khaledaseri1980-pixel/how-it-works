// الكهرباء تصنع: قوس اللحام، والطلاء الكهربائي، والتسخين بالحث.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

export default function () {
  const s = { m: 'arc', i: 120, h: 30, f: 10 }; let t = 0, g = 0;
  const el = board('اللحام والطلاء والتسخين بالحث', `
    <g class="v-arc"><rect data-part="work" x="150" y="190" width="150" height="34" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><rect data-part="work" x="304" y="190" width="186" height="34" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><path class="bead" fill="#e8762d"/><g class="tool"><g data-part="rod"><path d="M0 -14L34 -120" stroke="#b9a88a" stroke-width="12"/><path d="M28 -100L56 -190" stroke="var(--draw)" stroke-width="20"/></g><path data-part="arc" class="fl" fill="#fff3b0" stroke="#ffb020" stroke-width="4"/></g><path d="M170 224V252H40V70" fill="none" stroke="var(--draw)" stroke-width="5"/><rect data-part="src" x="16" y="70" width="86" height="90" rx="8" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><text class="mid src" x="59" y="120" text-anchor="middle" direction="ltr"></text></g>
    <g class="v-plate"><path data-part="bath" d="M130 70V236H510V70" fill="none" stroke="var(--draw)" stroke-width="6"/><rect x="134" y="100" width="372" height="132" fill="#4a90e2" opacity=".28"/><rect data-part="anode" class="an" y="60" height="150" fill="#c9793a" stroke="var(--draw)" stroke-width="4"/><g data-part="cath"><path d="M430 40V96" stroke="var(--draw)" stroke-width="5"/><rect x="408" y="96" width="44" height="100" rx="10" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><rect class="co" fill="none" stroke="#c9793a"/></g><g class="io" data-part="ion"></g><path d="M190 60V26H286M330 26H430V44" fill="none" stroke="var(--draw)" stroke-width="5"/><path d="M286 8V44M330 14V38" stroke="var(--draw)" stroke-width="6"/><text class="mid" x="262" y="22" text-anchor="middle">+</text></g>
    <g class="v-ind"><g data-part="piece"><rect x="190" y="84" width="260" height="110" fill="#5a6470"/><rect class="hot1" x="190" width="260" y="84"/><rect class="hot2" x="190" width="260"/><rect x="190" y="84" width="260" height="110" fill="none" stroke="var(--draw)" stroke-width="4"/></g><g data-part="coil">${[0, 1, 2, 3, 4].map(i => `<circle class="cc" cx="${216 + i * 52}" cy="58" r="15" stroke="var(--draw)" stroke-width="4"/><circle class="cc" cx="${216 + i * 52}" cy="220" r="15" stroke="var(--draw)" stroke-width="4"/>`).join('')}</g><text class="mid dp" x="560" y="146" text-anchor="middle" direction="ltr"></text></g>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('العملية', [['arc', 'لحام بالقوس'], ['plate', 'طلاء كهربائي'], ['ind', 'تسخين بالحث']], s.m, v => { s.m = v; }), ci = slider('تيار اللحام', 'A', 40, 250, 10, s.i, v => { s.i = +v; go('arc'); }), ch = slider('زمن الطلاء عند 10 A', 'min', 0, 60, 5, s.h, v => { s.h = +v; go('plate'); }), cf = slider('تردد الملف', 'kHz', 1, 200, 1, s.f, v => { s.f = +v; go('ind'); });
  return {
    el, controls: [cm, ci, ch, cf],
    set(o) { Object.assign(s, o); cm.set(s.m); ci.set(s.i); ch.set(s.h); cf.set(s.f); },
    frame(dt) {
      t += dt; g = (g + dt * 0.12) % 1; for (const k of ['arc', 'plate', 'ind']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'arc') {
        const w = 8 + s.i * 0.09, x = 302, j = Math.sin(t * 60) * 3; $('.tool', el).setAttribute('transform', `translate(${x} 188)`); $('.fl', el).setAttribute('d', `M-4 -16L${-w + j} 6H${w + j}L4 -16z`); $('.fl', el).style.opacity = 0.75 + 0.25 * Math.sin(t * 90); const dep = Math.min(34, s.i * 0.17); $('.bead', el).setAttribute('d', `M${x - w} 190Q${x} ${180 - g * 4} ${x + w} 190Q${x} ${190 + dep * 2} ${x - w} 190z`);
        text(el, { '.src': `${s.i} A`, '.m1': s.i < 80 ? 'تيار قليل: لحام سطحي' : s.i > 180 ? 'تيار كبير: يخترق أعمق وقد يثقب' : 'تيار مناسب لسماكة متوسطة', '.m2': `القدرة في القوس نحو ${(s.i * 25 / 1000).toFixed(1)} kW عند 25 V`, '.m3': 'جهد قليل وتيار ضخم: حرارة مركزة تصهر الحديد' });
      } else if (s.m === 'plate') {
        const m = 10 * s.h * 60 * 63.55 / (2 * 96485), k = Math.min(16, m * 1.35); const a = $('.an', el); a.setAttribute('width', 44 - k * 0.8); a.setAttribute('x', 168 + k * 0.4); const c = $('.co', el); c.setAttribute('x', 406 - k / 2); c.setAttribute('y', 94 - k / 2); c.setAttribute('width', 48 + k); c.setAttribute('height', 104 + k); c.setAttribute('rx', 12); c.setAttribute('stroke-width', k); $('.io', el).innerHTML = [...Array(12)].map((_, i) => { const p = (t * 0.18 + i / 12) % 1; return `<circle cx="${222 + p * 176}" cy="${118 + (i * 31) % 86}" r="6" fill="#c9793a" stroke="var(--sheet)" stroke-width="1.5"/>`; }).join('');
        text(el, { '.m1': `ترسب ${m.toFixed(1)} g من النحاس`, '.m2': 'ذرات تترك اللوح الموجب وتلتصق بالقطعة السالبة', '.m3': 'الكتلة مع التيار ومع الزمن: ضاعف أحدهما تتضاعف' });
      } else {
        const d = 16 / Math.sqrt(s.f), px = Math.min(55, d * 5); [['.hot1', 84], ['.hot2', 194 - px]].forEach(([q, y]) => { const n = $(q, el); n.setAttribute('y', y); n.setAttribute('height', px); n.style.fill = `rgb(255,${100 + Math.round(40 * Math.sin(t * 3))},40)`; }); el.querySelectorAll('.cc').forEach((n, i) => { n.style.fill = Math.sin(t * 6 + (i % 2) * Math.PI) > 0 ? '#e8762d' : '#c98a4a'; });
        text(el, { '.dp': `${d.toFixed(1)} mm`, '.m1': s.f > 50 ? 'يسخن السطح وحده' : s.f < 5 ? 'تدخل الحرارة أعمق' : 'طبقة متوسطة العمق', '.m2': 'لا نار ولا تلامس: التيار يولد داخل القطعة', '.m3': 'عمق تقريبي لفولاذ حار فقد مغناطيسيته' });
      }
    },
  };
}
