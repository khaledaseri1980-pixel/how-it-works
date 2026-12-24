// البادئ الناعم: نقص من كل نصف موجة، ثم نقص أقل فأقل حتى تصل كاملة.
import { $, choice } from '../ui.js';
import { board, text, curve } from './kit.js';

const T = 10, M = { dol: [6.5, 'وصل مباشر: 6.5 أضعاف التيار', 'هزة في المحرك وهبوط جهد عند الجيران'], soft: [3, 'بدء ناعم: 3 أضعاف فقط', 'يصعد الجهد بالتدريج خلال ثوانٍ'], heavy: [3, 'حمل ثقيل: المحرك لا يدور', 'نصف الجهد يعطي ربع العزم فقط'], stop: [1, 'إيقاف ناعم للمضخة', 'يبطئ الماء بالتدريج فلا يضرب الأنبوب'] };
const V = { dol: () => 1, soft: q => Math.min(1, 0.4 + q * 1.1), heavy: () => 0.5, stop: q => Math.max(0, 1 - q * 1.05) }, W = { dol: q => Math.min(1, q * 5), soft: q => Math.min(1, Math.max(0, q * 1.7 - 0.05)), heavy: () => 0, stop: q => Math.max(0, 1 - q) }, I = { dol: q => q > 0.22 ? 1 : 6.5 - 1.5 * (q / 0.22) ** 3, soft: q => q > 0.62 ? 1 : Math.min(3, 1 + q * 14), heavy: q => Math.min(3, 1 + q * 14), stop: q => q > 0.95 ? 0 : 1 };
export default function () {
  const s = { m: 'soft' }; let t = 0, a = 0;
  const el = board('البادئ الناعم', `<g data-part="wave"><rect x="340" y="24" width="270" height="116" rx="10" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><path d="${curve(350, 82, 250, 46, q => Math.sin(q * 6 * Math.PI))}" fill="none" stroke="var(--steel)" stroke-width="3"/><path class="ch" fill="#f57c14" fill-opacity=".55" stroke="#f57c14" stroke-width="3"/></g>
    <g data-part="scr"><rect x="366" y="164" width="96" height="92" rx="10" fill="#2f7de0" stroke="var(--draw)" stroke-width="5"/><path d="M394 178v64M434 178v64M382 226h24M422 194h24" stroke="#fff" stroke-width="4"/><path d="M382 198h24l-12 26zM422 222h24l-12-26z" fill="#fff"/></g><path d="M610 210H462M366 210H300" stroke="var(--draw)" stroke-width="6"/>
    <g data-part="motor"><circle cx="258" cy="210" r="46" fill="#f3c14b" stroke="var(--draw)" stroke-width="5"/><g class="ro"><path d="M258 176v68M224 210h68" stroke="var(--draw)" stroke-width="8"/></g></g>
    <g data-part="curr"><path d="M196 30V146H30" fill="none" stroke="var(--draw)" stroke-width="4"/><path class="cv" fill="none" stroke="#d9483b" stroke-width="5"/><circle class="pt" r="8" fill="#d9483b"/><text class="mid" x="248" y="50" text-anchor="middle">التيار</text></g>
    <g data-part="torque"><rect x="40" y="196" width="150" height="24" rx="12" fill="var(--grid)"/><rect class="tq" y="196" height="24" rx="12" fill="#2f9b57"/><text class="mid" x="115" y="184" text-anchor="middle">العزم المتاح</text></g>
    <text class="big m1" x="320" y="322" text-anchor="middle"></text><text class="mid m2" x="320" y="372" text-anchor="middle"></text>`);
  const c = choice('التشغيل', [['dol', 'مباشر'], ['soft', 'ناعم'], ['heavy', 'حمل ثقيل'], ['stop', 'إيقاف ناعم']], s.m, v => { s.m = v; t = 0; });
  return {
    el, controls: [c], set(o) { Object.assign(s, o); c.set(s.m); t = 0; },
    frame(dt) {
      t += dt; const q = Math.min(1, (t % (T + 2)) / T), v = V[s.m](q), w = W[s.m](q), al = 1 - v; a += w * dt * 400;
      let d = 'M350 82'; for (let k = 0; k < 6; k++) { const x0 = 350 + k * 250 / 6, on = al * 0.85; for (let j = 0; j <= 12; j++) { const u = on + (1 - on) * j / 12, y = 82 - 46 * Math.sin(u * Math.PI) * (k % 2 ? -1 : 1); if (!j) d += `L${(x0 + u * 41.67).toFixed(1)} 82`; d += `L${(x0 + u * 41.67).toFixed(1)} ${y.toFixed(1)}`; } }
      $('.ch', el).setAttribute('d', v > 0.02 ? d : 'M350 82'); $('.ro', el).setAttribute('transform', `rotate(${(a % 360).toFixed(0)} 258 210)`);
      const X = u => 192 - u * 156, Y = i => 146 - i * 16.5; $('.cv', el).setAttribute('d', Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 60).toFixed(1)} ${Y(I[s.m](i / 60)).toFixed(1)}`).join('')); $('.pt', el).setAttribute('cx', X(q).toFixed(1)); $('.pt', el).setAttribute('cy', Y(I[s.m](q)).toFixed(1)); $('.tq', el).setAttribute('x', (190 - 150 * v * v).toFixed(1)); $('.tq', el).setAttribute('width', (150 * v * v).toFixed(1));
      text(el, { '.m1': M[s.m][1], '.m2': M[s.m][2] });
    },
  };
}
