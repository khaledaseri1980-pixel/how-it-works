// معالجة الإشارة: أرقام تدخل وأرقام أنظف تخرج. متوسط متحرك، وتردد كاذب، وتحليل إلى ترددات.
import { $, choice } from '../ui.js';
import { board, text, TAU } from './kit.js';

const M = { raw: ['قبل المعالجة: نبض مدفون في الضجيج', 'الخرج يساوي الدخل'], avg: ['متوسط 9 عينات: ضجيج أقل ثلاث مرات', 'كل نقطة خرج معدل ما حولها'], over: ['متوسط 45 عينة: ضاعت القمة', 'نعومة زائدة تمحو ما نبحث عنه'], alias: ['عينات قليلة: موجة كاذبة', 'السريعة ظهرت بطيئة، ولا يصلحها برنامج'], fft: ['التحليل: ترددان مختلطان انفصلا', 'أزيز 60 Hz ونغمة 180 Hz'] };
export default function () {
  const s = { m: 'avg' }; let t = 0; const N = 150, R = Array.from({ length: 997 }, (_, i) => { const q = Math.sin(i * 127.1) * 43758.5; return (q - Math.floor(q) - 0.5) * 0.9; });
  const X = i => 40 + i * 560 / (N - 1), path = (a, y, k) => a.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${(y - v * k).toFixed(1)}`).join('');
  const el = board('إشارة قبل المعالجة وبعدها', `<g data-part="in"><rect x="30" y="16" width="580" height="122" rx="8" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/><path class="i" fill="none" stroke="#2f7de0" stroke-width="3"/></g><g data-part="samp" class="dt"></g><rect class="wn" data-part="win" y="20" height="114" fill="#f3c14b" fill-opacity=".45" stroke="#c98a00" stroke-width="3"/>
    <g data-part="out"><rect x="30" y="160" width="580" height="122" rx="8" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/><path class="o" fill="none" stroke="#d9483b" stroke-width="5"/></g><g data-part="bars" class="br">${Array.from({ length: 14 }, (_, i) => `<rect class="b${i}" x="${58 + i * 39}" width="24" fill="#f57c14"/>`).join('')}<text class="mid" x="148" y="184" text-anchor="middle">60 Hz</text><text class="mid" x="304" y="184" text-anchor="middle">180 Hz</text></g>
    <text class="big m1" x="320" y="332" text-anchor="middle"></text><text class="mid m2" x="320" y="382" text-anchor="middle"></text>`);
  const c = choice('المعالجة', [['raw', 'بدون'], ['avg', 'متوسط'], ['over', 'متوسط زائد'], ['alias', 'تردد كاذب'], ['fft', 'تحليل']], s.m, v => { s.m = v; }), beat = u => { const p = ((u % 1) + 1) % 1; return Math.exp(-(((p - 0.5) / 0.035) ** 2)) - 0.2 * Math.exp(-(((p - 0.58) / 0.03) ** 2)); };
  return {
    el, controls: [c], set(o) { Object.assign(s, o); c.set(s.m); },
    frame(dt) {
      t += dt; const m = s.m, W = { avg: 9, over: 45 }[m] || 1, S = Math.floor(t * 24), al = m === 'alias', ff = m === 'fft'; let a, b;
      if (al) { a = null; const f = 18, ph = t * 0.5; let d = '', o = '', q = ''; for (let i = 0; i <= 600; i++) d += `${i ? 'L' : 'M'}${(40 + i * 560 / 600).toFixed(1)} ${(77 - 42 * Math.sin(i / 600 * f * TAU + ph)).toFixed(1)}`; for (let i = 0; i <= 20; i++) { const x = 40 + i * 28, v = Math.sin(i / 20 * f * TAU + ph); q += `<circle cx="${x}" cy="${(77 - 42 * v).toFixed(1)}" r="7" fill="#f57c14" stroke="var(--draw)" stroke-width="2"/>`; } for (let i = 0; i <= 200; i++) o += `${i ? 'L' : 'M'}${(40 + i * 2.8).toFixed(1)} ${(221 - 42 * Math.sin(-i / 200 * 2 * TAU + ph)).toFixed(1)}`; $('.i', el).setAttribute('d', d); $('.o', el).setAttribute('d', o); $('.dt', el).innerHTML = q; } else {
        $('.dt', el).innerHTML = ''; const f = i => ff ? 0.55 * Math.sin(i * 0.17) + 0.4 * Math.sin(i * 0.51 + 1) : beat(i / 75) * 1.1 + R[((i % 997) + 997) % 997], h = (W - 1) / 2; a = Array.from({ length: N }, (_, i) => f(i + S)); b = a.map((_, i) => { let z = 0; for (let j = -h; j <= h; j++) z += f(i + S + j); return z / W; }); $('.i', el).setAttribute('d', path(a, 88, 42)); $('.o', el).setAttribute('d', path(b, 236, 46));
      }
      const w = $('.wn', el), wp = W * 3.76; w.style.opacity = W > 1 ? 1 : 0; w.setAttribute('width', wp.toFixed(1)); w.setAttribute('x', (40 + (560 - wp) * (1 - (t * 0.16) % 1)).toFixed(1)); $('.o', el).style.opacity = ff ? 0 : 1; $('.br', el).style.display = ff ? '' : 'none';
      if (ff) for (let i = 0; i < 14; i++) { const v = (i === 2 ? 78 : i === 6 ? 56 : 4 + 3 * Math.abs(Math.sin(t * 5 + i * 2))), q = $('.b' + i, el); q.setAttribute('y', (274 - v).toFixed(1)); q.setAttribute('height', v.toFixed(1)); }
      text(el, { '.m1': M[m][0], '.m2': M[m][1] });
    },
  };
}
