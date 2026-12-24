// المجال المغناطيسي حول الأجهزة: كم يبلغ عند كل مسافة، وأين الحد الدولي؟ القيم من جدول منظمة الصحة العالمية.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const D = { v: ['المكنسة', [800, 20, 2]], m: ['الميكروويف', [200, 8, 0.6]], w: ['الغسالة', [50, 3, 0.15]], f: ['الثلاجة', [1.7, 0.25, 0.01]] }, W = ['3 سنتيمترات', '30 سنتيمترًا', 'متر واحد'];
const lg = v => Math.max(0, (Math.log10(v) + 2) / 5);
export default function () {
  const s = { d: 'v', x: '1' }; let t = 0, h = 0;
  const el = board('المجال يضعف بسرعة مع البعد', `<path d="M40 214H600" stroke="var(--draw)" stroke-width="5"/>
    <g class="rg" fill="none" stroke="#2f7de0" stroke-width="4">${[1, 2, 3, 4, 5].map(i => `<circle class="c${i}" cx="520" cy="140" r="${i * 62}"/>`).join('')}</g>
    <g data-part="dev"><rect x="466" y="84" width="108" height="128" rx="12" fill="#dfe6ee" stroke="var(--draw)" stroke-width="4"/><circle cx="520" cy="146" r="32" fill="#9fb4cc" stroke="var(--draw)" stroke-width="4"/><path class="sp" d="M520 122v48M496 146h48" stroke="var(--draw)" stroke-width="5"/></g>
    <g class="man" data-part="you"><circle cx="0" cy="-104" r="20" fill="#e0a878" stroke="var(--draw)" stroke-width="3"/><path d="M-22-80h44v46h-9V0h-26v-34h-9z" fill="#f57c14" stroke="var(--draw)" stroke-width="3"/></g>
    <g data-part="scale"><rect x="70" y="244" width="500" height="26" rx="13" fill="var(--grid)"/><rect class="bb" y="244" height="26" rx="13" fill="#2f7de0"/></g><g data-part="limit"><path d="M${(570 - 500 * lg(200)).toFixed(0)} 232v50" stroke="#d9483b" stroke-width="6"/><text class="mid" x="${(570 - 500 * lg(200)).toFixed(0)}" y="308" text-anchor="middle">الحد 200 µT</text></g>
    <text class="big m1" x="320" y="350" text-anchor="middle"></text><text class="mid m2" x="320" y="392" text-anchor="middle"></text>`);
  const cd = choice('الجهاز', Object.entries(D).map(([k, v]) => [k, v[0]]), s.d, v => { s.d = v; }), cx = choice('بعدك عنه', [['0', '3cm'], ['1', '30cm'], ['2', '1m']], s.x, v => { s.x = v; });
  return {
    el, controls: [cd, cx], set(o) { Object.assign(s, o); s.x = String(s.x); cd.set(s.d); cx.set(s.x); },
    frame(dt) {
      t += dt; const [n, L] = D[s.d], v = L[+s.x], q = lg(v) * 500; h += (q - h) * Math.min(1, dt * 5);
      for (let i = 1; i < 6; i++) $('.c' + i, el).style.opacity = Math.max(0.04, lg(L[0] / i ** 3) * 0.8 * (0.7 + 0.3 * Math.sin(t * 6 - i))).toFixed(2);
      $('.sp', el).setAttribute('transform', `rotate(${(t * 200) % 360} 520 146)`); $('.man', el).setAttribute('transform', `translate(${[432, 300, 110][+s.x]} 212)`); $('.bb', el).setAttribute('x', (570 - h).toFixed(1)); $('.bb', el).setAttribute('width', h.toFixed(1)); $('.bb', el).style.fill = v > 200 ? '#f57c14' : '#2f7de0';
      text(el, { '.m1': `${n} على بعد ${W[+s.x]}: حتى ${v} µT`, '.m2': v > 200 ? 'قد يفوق الحد عند الملامسة، وللحظات فقط' : v > 1 ? `أقل من الحد بنحو ${Math.round(200 / v)} مرة` : 'مثل ما في هواء أي بيت' });
    },
  };
}
