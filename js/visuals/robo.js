// ذراع روبوت تنقل علبة، وباب سياج. المفاصل تدور، والزوايا تحسب من المكان المطلوب.
import { $, choice } from '../ui.js';
import { board, put, text } from './kit.js';

const B = [250, 236], L1 = 104, L2 = 96, A = [132, 214], C = [400, 214], M = { auto: ['آلي', 'سريع، والباب مغلق والناس خارج السياج'], teach: ['تعليم', 'بطيء: 250 مم في الثانية، وزر التمكين مضغوط'], open: ['فُتح الباب', 'قُطعت القدرة عن المحركات فورًا'] };
export default function () {
  const s = { m: 'auto' }; let t = 0, q = 0, x = A[0], y = 120;
  const el = board('ذراع روبوت داخل سياج تنقل علبة', `
    <g data-part="fence"><path d="M40 290V60M480 290V60M40 60H480" stroke="#e0b000" stroke-width="6"/>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<path d="M${40 + i * 44} 60V290" stroke="var(--rule)" stroke-width="2"/>`).join('')}<path class="gt" stroke="#e0b000" stroke-width="7"/></g>
    <path d="M30 290H610" stroke="var(--draw)" stroke-width="5"/>
    <g data-part="work"><rect x="92" y="236" width="80" height="54" fill="var(--steel)" stroke="var(--draw)" stroke-width="3"/><rect x="360" y="236" width="80" height="54" fill="var(--steel)" stroke="var(--draw)" stroke-width="3"/><rect class="bx" width="34" height="26" x="-17" y="-4" rx="3" fill="var(--blue)" stroke="var(--draw)" stroke-width="3"/></g>
    <g data-part="arm"><path d="M214 290h72l-14 -44h-44z" fill="var(--draw)"/><path class="a1" stroke="var(--or)" stroke-width="24" stroke-linecap="round"/><path class="a2" stroke="var(--or)" stroke-width="17" stroke-linecap="round"/></g>
    <g data-part="joint"><circle class="j0" r="17"/><circle class="j1" r="14"/><circle class="j2" r="10"/></g>
    <g data-part="tool"><path class="gr" stroke="var(--draw)" stroke-width="6"/></g>
    <g data-part="pendant"><rect x="520" y="120" width="84" height="104" rx="10" fill="var(--steel)" stroke="var(--draw)" stroke-width="3"/><rect class="lcd" x="530" y="130" width="64" height="34" rx="3"/><text class="sp" x="562" y="152" text-anchor="middle" style="fill:#10233f"></text><circle cx="546" cy="190" r="13" fill="var(--bad)" stroke="var(--draw)" stroke-width="2"/><rect class="en" x="572" y="178" width="20" height="26" rx="4" stroke="var(--draw)" stroke-width="2"/><text x="562" y="250" text-anchor="middle">لوحة التعليم</text></g>
    <g data-part="calc"><text class="mid an" x="562" y="90" text-anchor="middle"></text></g>
    <text class="big m1" x="320" y="350" text-anchor="middle"></text><text class="mid m2" x="320" y="396" text-anchor="middle"></text>`);
  el.querySelectorAll('[data-part=joint] circle').forEach(c => { c.setAttribute('fill', 'var(--sheet)'); c.setAttribute('stroke', 'var(--draw)'); c.setAttribute('stroke-width', '5'); });
  const cm = choice('الوضع', [['auto', 'آلي'], ['teach', 'تعليم'], ['open', 'فتح الباب']], s.m, v => { s.m = v; });
  return {
    el, controls: [cm],
    set(o) { Object.assign(s, o); cm.set(s.m); },
    frame(dt) {
      t += dt; q = (q + dt * (s.m === 'auto' ? 0.26 : s.m === 'teach' ? 0.06 : 0)) % 1; const E = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, half = q < 0.5, r = half ? q * 2 : q * 2 - 1, up = 116;
      const P = half ? A : C, Q = half ? C : A, go = E((r - 0.22) / 0.5); x = P[0] + (Q[0] - P[0]) * go; const dn = Math.max(1 - E(r / 0.2), E((r - 0.76) / 0.2)); y = up + (P[1] - 22 - up) * dn - 26 * Math.sin(go * Math.PI);
      const dx = x - B[0], dy = B[1] - y, D = Math.min(L1 + L2 - 1, Math.hypot(dx, dy)), a = Math.atan2(dy, dx), b = Math.acos((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D)), sg = dx < 0 ? -1 : 1, th = a + sg * b, ex = B[0] + L1 * Math.cos(th), ey = B[1] - L1 * Math.sin(th);
      const f = v => v.toFixed(1); put(el, '.a1', { d: `M${B}L${f(ex)} ${f(ey)}` }); put(el, '.a2', { d: `M${f(ex)} ${f(ey)}L${f(x)} ${f(y)}` }); put(el, '.j0', { cx: B[0], cy: B[1] }); put(el, '.j1', { cx: f(ex), cy: f(ey) }); put(el, '.j2', { cx: f(x), cy: f(y) });
      const g = half ? 17 : 24; put(el, '.gr', { d: `M${f(x)} ${f(y)}v8M${f(x - g)} ${f(y + 24)}v-14h${2 * g}v14` });
      const [bx, by] = half ? [x, y + 22] : [C[0], C[1]]; put(el, '.bx', { transform: `translate(${f(bx)} ${f(by)})` }); $('.bx', el).style.opacity = half ? 1 : Math.max(0, 1 - r * 1.6); put(el, '.gt', { d: s.m === 'open' ? 'M480 120L520 92' : 'M480 120V290' });
      $('.en', el).style.fill = s.m === 'teach' ? 'var(--ok,#1f9d61)' : 'var(--sheet)'; text(el, { '.sp': s.m === 'auto' ? '100%' : s.m === 'teach' ? '250' : 'STOP', '.an': `${(th * 57.3).toFixed(0)}°`, '.m1': M[s.m][0], '.m2': M[s.m][1] });
    },
  };
}
