// حوض الطلاء: التيار ينقل المعدن ذرة ذرة. السماكة = تيار × زمن، والاتجاه يقرر من يكسب.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const M = { slow: [1, 'تيار قليل: نحو 13 µm في الساعة', 'طبقة ناعمة لكنها بطيئة'], good: [3, 'تيار مناسب: نحو 40 µm في الساعة', 'سمك نصف شعرة تقريبًا'], high: [9, 'تيار زائد: طبقة محروقة', 'تتراكم على الأطراف خشنة وتتقشر'], rev: [-3, 'عكست القطبين: القطعة تذوب', 'الموجب يفقد المعدن، والسالب يكسبه'] };
export default function () {
  const s = { m: 'good' }; let t = 0, k = 0;
  const el = board('حوض الطلاء الكهربائي', `<path d="M110 104V258H530V104" fill="#8fd0ea" fill-opacity=".45" stroke="var(--draw)" stroke-width="6"/><path d="M110 122H530" stroke="#5fb3e6" stroke-width="4"/>
    <g data-part="src"><rect x="262" y="18" width="116" height="48" rx="8" fill="#f3c14b" stroke="var(--draw)" stroke-width="4"/><text class="big pr" x="358" y="52" text-anchor="middle" style="fill:#0e1a2e"></text><text class="big pl" x="282" y="52" text-anchor="middle" style="fill:#0e1a2e"></text></g><path d="M378 42H470V96M262 42H170V96" fill="none" stroke="var(--draw)" stroke-width="6"/><path class="wr" d="M378 42H470V96M170 96V42H262" fill="none" stroke="#f57c14" stroke-width="4" stroke-dasharray="6 12"/>
    <g data-part="anode"><rect class="an" x="446" y="96" width="48" height="142" fill="#c8733a" stroke="var(--draw)" stroke-width="4"/></g>
    <g data-part="part"><path class="cl" d="M170 94v20" stroke="#c8733a" stroke-linecap="round"/><circle class="co" cx="170" cy="172" fill="#c8733a"/><circle class="ob" cx="170" cy="172" fill="#c9d0d8" stroke="var(--draw)" stroke-width="3"/><path d="M170 96v26" stroke="var(--draw)" stroke-width="6"/><g class="bu">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<circle r="${7 + i % 3 * 3}" cx="${(170 + 56 * Math.cos(i * 0.785)).toFixed(0)}" cy="${(172 + 56 * Math.sin(i * 0.785)).toFixed(0)}" fill="#6b4a35"/>`).join('')}</g></g>
    <g data-part="ions" class="io">${Array.from({ length: 10 }, () => '<g><circle r="11" fill="#f0a25c" stroke="var(--draw)" stroke-width="2"/><path d="M-5 0h10M0-5v10" stroke="#0e1a2e" stroke-width="2.5"/></g>').join('')}</g>
    <text class="mid" x="568" y="180" text-anchor="middle">نحاس</text><text class="mid" x="66" y="180" text-anchor="middle">القطعة</text><text class="big m1" x="320" y="320" text-anchor="middle"></text><text class="mid m2" x="320" y="370" text-anchor="middle"></text>`);
  const c = choice('التيار', [['slow', 'قليل'], ['good', 'مناسب'], ['high', 'زائد'], ['rev', 'معكوس']], s.m, v => { s.m = v; k = 0; }), I = [...el.querySelectorAll('.io g')];
  return {
    el, controls: [c], set(o) { Object.assign(s, o); c.set(s.m); k = 0; },
    frame(dt) {
      t += dt; const [a, m1, m2] = M[s.m], r = a < 0; k = Math.min(1, k + dt * 0.12 * Math.min(4, Math.abs(a)));
      I.forEach((g, i) => { const p = (t * 0.07 * Math.min(5, Math.abs(a) + 1) + i / 10) % 1, x = r ? 226 + p * 214 : 436 - p * 206; g.setAttribute('transform', `translate(${x.toFixed(1)} ${(150 + (i * 37) % 80).toFixed(0)})`); });
      $('.ob', el).setAttribute('r', r ? (46 - 16 * k).toFixed(1) : 46); $('.co', el).setAttribute('r', r ? 0 : (46 + 14 * k * Math.min(1, a / 3)).toFixed(1)); $('.cl', el).setAttribute('stroke-width', r ? 0 : 14); $('.bu', el).style.opacity = a > 5 ? k.toFixed(2) : 0;
      const w = r ? 48 + 10 * k : 48 - 14 * k; $('.an', el).setAttribute('width', w.toFixed(1)); $('.an', el).setAttribute('x', (470 - w / 2).toFixed(1)); $('.wr', el).style.strokeDashoffset = (t * 40 * (r ? 1 : -1)).toFixed(1);
      text(el, { '.pr': r ? '−' : '+', '.pl': r ? '+' : '−', '.m1': m1, '.m2': m2 });
    },
  };
}
