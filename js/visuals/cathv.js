// الحماية الكاثودية: نجعل الأنبوب كله قطبًا سالبًا فلا يصدأ.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const M = { none: [0.55, 'بلا حماية: 0.55− فولت', 'يخرج التيار من نقطة ضعيفة فتتآكل'], mg: [0.95, 'مغنيسيوم مضحٍّ: 0.95− فولت', 'يذوب المغنيسيوم بدل الأنبوب، بلا كهرباء'], icp: [1.05, 'تيار مفروض: 1.05− فولت', 'جهاز واحد يحمي كيلومترات من الأنبوب'], rev: [0.2, 'عكس الطرفين: كارثة', 'صار الأنبوب هو المضحى به فيثقب سريعًا'] };
export default function () {
  const s = { m: 'none' }; let t = 0, r = 0, n = 0.55;
  const el = board('حماية أنبوب مدفون', `<rect x="20" y="104" width="600" height="186" fill="#b98f62" fill-opacity=".35"/><path d="M20 104H620" stroke="var(--draw)" stroke-width="5"/>
    <g data-part="pipe"><rect x="30" y="206" width="400" height="50" rx="8" fill="#8d949c" stroke="var(--draw)" stroke-width="5"/><path d="M30 216H430" stroke="#2f7de0" stroke-width="6" opacity=".6"/></g><g class="ru" data-part="rust"><circle cx="190" cy="208" r="16" fill="#a8461f"/><circle cx="212" cy="212" r="10" fill="#7a2f12"/></g>
    <g data-part="anode"><rect class="ad" x="530" width="40" fill="#cfd6de" stroke="var(--draw)" stroke-width="4"/></g><path class="wi" d="M400 206V84H550V170" fill="none" stroke="var(--draw)" stroke-width="5"/>
    <g class="rc" data-part="rect"><rect x="430" y="52" width="92" height="62" rx="8" fill="#f3c14b" stroke="var(--draw)" stroke-width="4"/><text class="big sg" x="476" y="92" text-anchor="middle" style="fill:#0e1a2e"></text></g>
    <g class="io">${Array.from({ length: 8 }, () => '<circle r="7" fill="#f57c14"/>').join('')}</g>
    <g data-part="ref"><path d="M110 104v24" stroke="#c8733a" stroke-width="16"/><path d="M110 104V72H150M250 72H290V206" fill="none" stroke="var(--draw)" stroke-width="4"/><rect x="150" y="30" width="100" height="58" rx="8" fill="#dfeee0" stroke="var(--draw)" stroke-width="4"/><text class="big mv" x="200" y="68" text-anchor="middle" style="fill:#0e1a2e"></text></g>
    <text class="big m1" x="320" y="336" text-anchor="middle"></text><text class="mid m2" x="320" y="384" text-anchor="middle"></text>`);
  const c = choice('الحماية', [['none', 'بدون'], ['mg', 'مغنيسيوم'], ['icp', 'تيار مفروض'], ['rev', 'توصيل معكوس']], s.m, v => { s.m = v; r = v === 'rev' ? 0.3 : 0; }), I = [...el.querySelectorAll('.io circle')];
  return {
    el, controls: [c], set(o) { Object.assign(s, o); c.set(s.m); r = s.m === 'rev' ? 0.3 : 0; },
    frame(dt) {
      t += dt; const [v, m1, m2] = M[s.m], bad = s.m === 'none' || s.m === 'rev', on = s.m !== 'none', e = s.m === 'icp' || s.m === 'rev'; n += (v - n) * Math.min(1, dt * 4); r = Math.min(1, r + dt * (s.m === 'rev' ? 0.4 : 0.15));
      $('.ru', el).style.opacity = bad ? r.toFixed(2) : 0.12; $('.rc', el).style.opacity = e ? 1 : 0; $('.wi', el).style.opacity = on ? 1 : 0.12; const h = s.m === 'mg' ? 96 - 26 * r : 96, a = $('.ad', el); a.setAttribute('y', (218 - h / 2).toFixed(1)); a.setAttribute('height', h.toFixed(1)); a.style.fill = e ? '#454c57' : ''; a.style.opacity = on ? 1 : 0.12;
      I.forEach((q, i) => { const p = (t * 0.3 + i / 8) % 1, z = s.m === 'rev' ? 1 - p : p, ex = 60 + (i * 47) % 340; q.style.opacity = on ? 1 : 0; q.setAttribute('cx', (528 + (ex - 528) * z).toFixed(1)); q.setAttribute('cy', (232 + Math.sin(z * 3.14) * (i % 2 ? 44 : -64) - (i % 2 ? -24 : 26) * z).toFixed(1)); });
      text(el, { '.sg': s.m === 'rev' ? '+   −' : '−   +', '.mv': `−${n.toFixed(2)}`, '.m1': m1, '.m2': m2 });
    },
  };
}
