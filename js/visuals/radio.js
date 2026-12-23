// رسم توضيحي لا محاكاة تغطية: الفقد في الفضاء الحر مع فقد تقريبي للجدار بحسب النطاق.
import { $, choice, slider } from '../ui.js';
import { TAU, board, curve, put, sin, text } from './kit.js';

const B = { fm: [100, 'FM ‏100 MHz', 3, 2, 'راديو'], g2: [2400, '2.4 GHz', 7, 6, 'واي فاي'], g5: [5000, '5 GHz', 14, 14, 'واي فاي'] };
export default function () {
  const s = { b: 'g2', d: 10, w: 0 };
  let t = 0;
  const el = board('هوائي مرسل وموجة تعبر جدرانًا إلى هاتف', `
    <g data-part="tx"><rect class="cab" x="24" y="176" width="90" height="40" rx="8"/><path d="M44 176V90M94 176V90" stroke="var(--draw)" stroke-width="7" stroke-linecap="round"/><circle class="el" cx="94" r="7" fill="var(--or)"/></g>
    <g data-part="wave"><path class="w wv" stroke="var(--or)"/></g>
    <g data-part="wall">${[0, 1, 2].map(k => `<g class="wl${k}"><rect x="${240 + k * 90}" y="40" width="26" height="190" fill="#b9825a" stroke="var(--draw)" stroke-width="2"/><path stroke="var(--draw)" stroke-width="1" d="${[1, 2, 3, 4, 5].map(j => `M${240 + k * 90} ${40 + j * 32}h26`).join('')}"/></g>`).join('')}</g>
    <g data-part="rx"><rect class="gap" x="552" y="80" width="66" height="126" rx="12"/><rect x="560" y="94" width="50" height="92" fill="var(--blue)"/>${[0, 1, 2, 3].map(k => `<rect class="k${k}" x="${566 + k * 11}" y="${156 - k * 11}" width="8" height="${14 + k * 11}"/>`).join('')}</g>
    <g data-part="length"><path class="lm" stroke="var(--ok)" stroke-width="4"/><text class="mid lt" x="104" y="298"></text></g>
    <text class="big r1" x="320" y="352" text-anchor="middle"></text><text class="mid r2" x="320" y="394" text-anchor="middle"></text>`);
  const cb = choice('النطاق', [['fm', 'راديو FM'], ['g2', '2.4 GHz'], ['g5', '5 GHz']], s.b, v => { s.b = v; }), cd = slider({ label: 'البعد', min: 1, max: 50, step: 1, value: s.d, format: v => v + ' m' }, v => { s.d = v; }), cw = choice('الجدران', [[0, 'بلا'], [1, 'جدار'], [2, 'جداران'], [3, 'ثلاثة']], s.w, v => { s.w = +v; });
  return {
    el, controls: [cb, cd, cw],
    set(o) { Object.assign(s, o); cb.set(s.b); cd.set(s.d); cw.set(s.w); },
    frame(dt) {
      t += dt; const [f, , n, loss] = B[s.b], lam = 300 / f, rx = (s.b === 'fm' ? 50 : 20) - (20 * Math.log10(s.d) + 20 * Math.log10(f) - 27.55) - s.w * loss, bars = rx > -55 ? 4 : rx > -65 ? 3 : rx > -75 ? 2 : rx > -85 ? 1 : 0, amp = u => { let a = 1 / (1 + u * s.d / 25); for (let k = 0; k < s.w; k++) if (u > (253 + k * 90 - 104) / 440) a *= 10 ** (-loss / 26); return a; };
      put(el, '.el', { cy: 133 + 34 * sin(t * 9) }); put(el, '.wv', { d: curve(104, 133, 440, 50, u => amp(u) * sin(u * n * TAU - t * 9), 260) }); for (let k = 0; k < 3; k++) $('.wl' + k, el).style.opacity = k < s.w ? 0.75 : 0; for (let k = 0; k < 4; k++) $('.k' + k, el).setAttribute('fill', k < bars ? '#fff' : '#ffffff44');
      put(el, '.lm', { d: `M104 262V274H${104 + 440 / n}V262` }); text(el, { '.lt': `طول الموجة ${lam >= 1 ? lam.toFixed(0) + ' m' : (lam * 100).toFixed(1) + ' cm'}`, '.r1': bars > 2 ? 'إشارة قوية' : bars ? 'إشارة ضعيفة' : 'انقطع الاتصال', '.r2': s.b === 'g5' ? 'أسرع، لكن الجدران تضعفه أكثر' : s.b === 'g2' ? 'أبطأ، ويعبر الجدران أفضل' : 'موجة طويلة تصل بعيدًا وتحمل بيانات أقل' });
    },
  };
}
