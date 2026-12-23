// القطار الكهربائي: من السلك إلى العجلات فالعودة، والكبح الذي يعيد الطاقة.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

export default function () {
  const s = { m: 'go', v: '25', p: 4 }; let t = 0, x = 0;
  const el = board('طريق التيار في القطار الكهربائي', `
    <g data-part="sub"><rect x="24" y="120" width="84" height="100" rx="8" fill="var(--steel)" stroke="var(--draw)" stroke-width="5"/><path d="M70 136L52 172H66L60 204L82 164H68z" fill="#ffd24a"/></g>
    <path data-part="wire" d="M66 120V46H620" fill="none" stroke="#c98a4a" stroke-width="6"/><path data-part="rail" d="M66 220V240H620" fill="none" stroke="var(--draw)" stroke-width="8"/>
    <g data-part="panto"><path d="M330 104L362 74L336 48M312 48H360" fill="none" stroke="var(--draw)" stroke-width="5"/></g>
    <g data-part="train"><path d="M210 104H520Q572 108 588 160V206H210z" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5"/>${[0, 1, 2, 3].map(i => `<rect class="wn" x="${232 + i * 66}" y="122" width="46" height="30" rx="5" stroke="var(--draw)" stroke-width="3"/>`).join('')}<path d="M520 122H546Q560 130 568 152H520z" fill="#8fd0ff" stroke="var(--draw)" stroke-width="3"/></g>
    <g data-part="motor">${[262, 520].map(c => `<g class="wh" data-c="${c}"><circle cx="${c}" cy="216" r="22" fill="var(--steel)" stroke="var(--draw)" stroke-width="5"/><path class="sp" d="M${c - 18} 216H${c + 18}M${c} 198V234" stroke="var(--draw)" stroke-width="4"/></g>`).join('')}</g>
    <g class="ds"></g>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const cm = choice('السائق', [['go', 'يسرع'], ['coast', 'يترك القطار ينساب'], ['brake', 'يكبح']], s.m, v => { s.m = v; }), cv = choice('جهد السلك', [['0.75', '750 V DC'], ['3', '3 kV DC'], ['25', '25 kV AC']], s.v, v => { s.v = v; }), cp = slider('قدرة القطار', 'MW', 1, 8, 0.5, s.p, v => { s.p = +v; });
  const path = [[66, 120], [66, 46], [336, 46], [350, 74], [330, 104], [262, 160], [262, 238], [66, 238], [66, 220]], L = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1])), T = L.reduce((a, b) => a + b, 0), at = d => { let i = 0; while (i < L.length - 1 && d > L[i]) d -= L[i++]; const k = d / L[i], a = path[i], b = path[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  return {
    el, controls: [cm, cv, cp],
    set(o) { Object.assign(s, o); cm.set(s.m); cv.set(s.v); cp.set(s.p); },
    frame(dt) {
      const d = s.m === 'go' ? 1 : s.m === 'brake' ? -1 : 0, I = s.p * 1000 / +s.v; t += dt; x += d * dt * 90; $('.ds', el).innerHTML = d ? [...Array(22)].map((_, i) => { const p = at(((x + i * T / 22) % T + T) % T); return `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="5" fill="${d > 0 ? '#ff7a1a' : '#35c46a'}" stroke="var(--sheet)" stroke-width="1.5"/>`; }).join('') : '';
      el.querySelectorAll('.wh').forEach(g => { $('.sp', g).setAttribute('transform', `rotate(${t * (d < 0 ? 120 : 220) % 360} ${g.dataset.c} 216)`); }); el.querySelectorAll('.wn').forEach(n => { n.style.fill = '#ffe9a0'; });
      text(el, { '.m1': d > 0 ? `التيار نحو ${Math.round(I)} A` : d ? 'المحرك صار مولدًا' : 'لا يسحب المحرك شيئًا', '.m2': d > 0 ? (+s.v < 1 ? 'جهد قليل وتيار ضخم: محطات متقاربة' : +s.v > 10 ? 'جهد عالٍ وتيار أقل: محطات متباعدة' : 'وسط بين الاثنين') : d ? 'تعود الطاقة إلى السلك ليأخذها قطار آخر' : 'العجلات على القضبان تكاد لا تحتك', '.m3': d > 0 ? 'ينزل من السلك ويعود في القضبان' : d ? 'وإن لم يوجد من يأخذها حُرقت في مقاومات' : 'لذلك ينساب القطار كيلومترات' });
    },
  };
}
