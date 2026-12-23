// طريقة اللومن: ‏E = N·Φ·UF·MF / A. معامل الاستفادة يتغير مع لون الجدران، والصيانة 0.8.
import { $, choice, slider } from '../ui.js';
import { board, put, text } from './kit.js';

const ROOM = { live: ['غرفة معيشة', 150], kit: ['مطبخ', 350], off: ['مكتب', 500] }, UF = { light: 0.6, dark: 0.35 }, COL = { 2700: '#ffb85c', 4000: '#fff0c8', 6500: '#d4e8ff' }, MF = 0.8;
export default function () {
  const s = { n: 4, phi: 800, a: 20, wall: 'light', room: 'live', k: 2700 };
  const el = board('غرفة ولمبات في سقفها وشدة الإضاءة على الطاولة', `
    <g data-part="wall"><rect class="wl" x="60" y="30" width="520" height="270" stroke="var(--draw)" stroke-width="3"/></g>
    <g data-part="light" class="cn"></g><rect class="dk" x="60" y="30" width="520" height="270" fill="#0a1424"/>
    <g data-part="lamps" class="lm"></g>
    <g data-part="table"><path d="M190 238H450M210 238V298M430 238V298" stroke="#a8683a" stroke-width="10"/><rect class="lcd" x="286" y="204" width="70" height="32" rx="4"/><text class="lx" x="321" y="227" text-anchor="middle" style="fill:#10233f;font-weight:700"></text></g>
    <g data-part="target"><rect x="60" y="330" width="520" height="24" rx="4" fill="var(--steel2)"/><rect class="br" x="60" y="330" height="24" rx="4" fill="var(--or)"/><path class="tg" stroke="var(--draw)" stroke-width="4"/><text class="tt" y="322" text-anchor="middle"></text></g>
    <text class="mid m1" x="60" y="388"></text><text class="mid m2" x="60" y="420"></text>`);
  const cr = choice('المكان', Object.entries(ROOM).map(([k, v]) => [k, v[0]]), s.room, v => { s.room = v; }), cn = slider({ label: 'عدد اللمبات', min: 1, max: 12, step: 1, value: s.n }, v => { s.n = v; }), cp = slider({ label: 'ضوء اللمبة', min: 200, max: 2000, step: 100, value: s.phi, unit: 'lm', format: v => v + ' lm' }, v => { s.phi = v; }), ca = slider({ label: 'مساحة الغرفة', min: 6, max: 50, step: 2, value: s.a, format: v => v + ' m²' }, v => { s.a = v; }), cw = choice('الجدران', [['light', 'فاتحة'], ['dark', 'داكنة']], s.wall, v => { s.wall = v; }), ck = choice('لون الضوء', [[2700, 'دافئ'], [4000, 'محايد'], [6500, 'بارد']], s.k, v => { s.k = +v; });
  return {
    el, controls: [cr, cn, cp, ca, cw, ck],
    set(o) { Object.assign(s, o); cr.set(s.room); cn.set(s.n); cp.set(s.phi); ca.set(s.a); cw.set(s.wall); ck.set(s.k); },
    frame() {
      const E = s.n * s.phi * UF[s.wall] * MF / s.a, need = ROOM[s.room][1], c = COL[s.k], q = Math.min(1, E / 700), key = `${s.n}|${s.k}`;
      put(el, '.wl', { fill: s.wall === 'light' ? '#efe6d6' : '#6b5a55' }); $('.dk', el).style.opacity = 0.72 * (1 - q ** 0.45);
      if (key !== el.dataset.k) { el.dataset.k = key; const x = i => 60 + 520 * (i + 0.5) / s.n, r = Math.min(90, 260 / s.n + 24); $('.lm', el).innerHTML = [...Array(s.n)].map((_, i) => `<path d="M${x(i)} 32V48" stroke="var(--draw)" stroke-width="3"/><circle cx="${x(i)}" cy="58" r="11" fill="${c}" stroke="#10233f" stroke-width="1.5"/>`).join(''); $('.cn', el).innerHTML = [...Array(s.n)].map((_, i) => `<path d="M${x(i) - 10} 62L${Math.max(62, x(i) - r)} 298H${Math.min(578, x(i) + r)}L${x(i) + 10} 62z" fill="${c}" opacity=".45"/>`).join(''); }
      const W = v => Math.min(520, v / 1000 * 520); put(el, '.br', { width: W(E).toFixed(0), fill: E < need * 0.8 ? 'var(--bad)' : 'var(--ok)' }); put(el, '.tg', { d: `M${60 + W(need)} 326V358` }); put(el, '.tt', { x: 60 + Math.max(60, W(need)) });
      text(el, { '.lx': `${Math.round(E)}`, '.tt': `المطلوب: ${need} lx`, '.m1': `الإضاءة على الطاولة: ${Math.round(E)} lx`, '.m2': E < need * 0.8 ? `قليلة. تحتاج ${Math.ceil(need * s.a / (s.phi * UF[s.wall] * MF))} لمبات من هذا النوع` : E > need * 2 ? 'أكثر من الحاجة، وقد تتعب العين' : 'مناسبة لهذا المكان' });
    },
  };
}
