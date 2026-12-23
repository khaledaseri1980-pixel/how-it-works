// موجة ناعمة تصير أرقامًا ثم تعود موجة مدرجة. بتات أكثر درجات أدق، وعينات أكثر نقاط أقرب.
import { choice, slider } from '../ui.js';
import { board, curve, put, sin, TAU, text } from './kit.js';

export default function () {
  const s = { n: 3, f: 16, w: 1 }; let t = 0;
  const v = q => 2.5 + 2 * sin(q * TAU * s.w + 0.3), X = q => 60 + q * 520, Y = u => 262 - u * 42;
  const el = board('موجة وعيناتها ودرجات المحول الرقمي', `
    <g data-part="levels" class="lv"></g>
    <path d="M60 40V262H590" stroke="var(--draw)" stroke-width="3"/><text x="34" y="58" text-anchor="middle">5V</text><text x="34" y="266" text-anchor="middle">0</text>
    <g data-part="wave"><path class="wv" stroke="var(--blue)" stroke-width="4"/></g>
    <g data-part="dac"><path class="st" stroke="var(--or)" stroke-width="4"/></g>
    <g data-part="sample" class="sm"></g>
    <path class="cur" stroke="var(--soft)" stroke-width="2"/>
    <g data-part="code"><rect class="lcd" x="196" y="284" width="248" height="52" rx="7"/><text class="big cd" x="320" y="320" text-anchor="middle" style="fill:#10233f"></text></g>
    <text class="mid m1" x="320" y="376" text-anchor="middle"></text><text class="mid m2" x="320" y="412" text-anchor="middle"></text>`);
  let sig = '';
  const cn = slider('عدد البتات', 'بت', 1, 8, 1, s.n, x => { s.n = +x; }), cf = slider('عدد العينات', '', 4, 64, 2, s.f, x => { s.f = +x; }), cw = choice('سرعة الموجة', [[1, 'بطيئة'], [3, 'أسرع'], [9, 'سريعة جدًا']], s.w, x => { s.w = +x; });
  return {
    el, controls: [cn, cf, cw],
    set(o) { Object.assign(s, o); cn.set(s.n); cf.set(s.f); cw.set(s.w); },
    frame(dt) {
      t += dt; const N = 2 ** s.n, Q = 5 / N, code = q => Math.min(N - 1, Math.floor(v(q) / Q)), z = JSON.stringify(s);
      if (z !== sig) {
        sig = z; let l = '', d = '', m = ''; if (N <= 32) for (let i = 1; i <= N; i++) l += `<path d="M60 ${Y(i * Q).toFixed(1)}H590" stroke="var(--rule)" stroke-width="1.5"/>`; el.querySelector('.lv').innerHTML = l;
        for (let i = 0; i < s.f; i++) { const q = i / s.f, y = Y((code(q) + 0.5) * Q).toFixed(1); d += `${i ? 'V' + y : `M${X(q)} ${y}`}H${X((i + 1) / s.f).toFixed(1)}`; m += `<circle cx="${X(q).toFixed(1)}" cy="${Y(v(q)).toFixed(1)}" r="${s.f > 40 ? 3.5 : 5.5}" fill="var(--sheet)" stroke="var(--draw)" stroke-width="2.5"/>`; }
        put(el, '.st', { d }); el.querySelector('.sm').innerHTML = m; put(el, '.wv', { d: curve(60, 262, 520, 42, q => v(q), 300) });
      }
      const i = Math.floor(t * 3) % s.f, q = i / s.f, c = code(q), bad = s.f <= 2 * s.w; put(el, '.cur', { d: `M${X(q).toFixed(1)} 40V262` });
      text(el, { '.cd': c.toString(2).padStart(s.n, '0'), '.m1': `${v(q).toFixed(2)} V ← الرقم ${c} من ${N - 1}`, '.m2': bad ? 'عينات قليلة: خرجت موجة كاذبة' : `الدرجة ${Q >= 0.1 ? Q.toFixed(2) + ' V' : (Q * 1000).toFixed(0) + ' mV'}، والدرجات ${N}` });
    },
  };
}
