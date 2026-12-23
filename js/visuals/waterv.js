// محطات المياه: تتابع المضخات، والطرق المائي، والتحلية بالتناضح العكسي.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

export default function () {
  const s = { m: 'stage', q: 40, r: '0', p: 55 }; let t = 0, st = 0;
  const el = board('كهرباء تحرك الماء', `
    <g class="v-stage"><g data-part="tank"><rect x="30" y="50" width="130" height="180" rx="8" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5"/><rect class="tl" x="34" width="122" fill="#5cb8ff"/></g><path d="M160 210H560M560 210V60H610" fill="none" stroke="var(--steel)" stroke-width="16"/><g data-part="pump">${[230, 340, 450].map((x, i) => `<g><circle class="pc p${i}" cx="${x}" cy="186" r="38" stroke="var(--draw)" stroke-width="4"/><path class="im" d="M${x} 160V212M${x - 26} 186H${x + 26}" stroke="var(--draw)" stroke-width="6"/><text class="mid" x="${x}" y="134" text-anchor="middle">${i + 1}</text></g>`).join('')}</g></g>
    <g class="v-ham"><g data-part="valve"><path d="M40 170H600" stroke="var(--steel)" stroke-width="40"/><path class="fl" d="M44 170H596" stroke="#5cb8ff" stroke-width="26" stroke-dasharray="26 16"/><path class="wv" stroke="#e03a2f" stroke-width="34" opacity=".75"/><path class="vv" d="M560 128V212" stroke="var(--draw)" stroke-width="12"/></g><circle cx="300" cy="78" r="46" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5"/><path d="M300 124V150" stroke="var(--draw)" stroke-width="8"/><path class="nd" d="M300 78V42" stroke="#e03a2f" stroke-width="6" stroke-linecap="round"/><path d="M326 46A42 42 0 0 1 340 92" fill="none" stroke="#e03a2f" stroke-width="7"/></g>
    <g class="v-ro"><rect x="150" y="60" width="380" height="170" rx="10" fill="#8fd0ff" fill-opacity=".45" stroke="var(--draw)" stroke-width="5"/><path data-part="memb" d="M340 62V228" stroke="var(--or)" stroke-width="9" stroke-dasharray="9 5"/><g class="sa" data-part="salt">${[...Array(18)].map(() => '<rect width="11" height="11" fill="#fff" stroke="#0e1a2e" stroke-width="2"/>').join('')}</g><g class="wa" fill="#2f7fe0">${[...Array(16)].map(() => '<circle r="6"/>').join('')}</g><g data-part="hp"><circle cx="80" cy="146" r="40" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><path class="ri" d="M80 118V174M52 146H108" stroke="var(--draw)" stroke-width="6"/><path d="M120 146H150" stroke="var(--draw)" stroke-width="10"/></g><text class="mid" x="245" y="48" text-anchor="middle">ماء البحر</text><text class="mid" x="435" y="48" text-anchor="middle">ماء عذب</text></g>
    <text class="big m1" x="320" y="308" text-anchor="middle"></text><text class="mid m2" x="320" y="348" text-anchor="middle"></text><text class="mid m3" x="320" y="384" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['stage', 'تتابع المضخات'], ['ham', 'الطرق المائي'], ['ro', 'التحلية']], s.m, v => { s.m = v; st = 0; }), cq = slider('طلب الماء', '%', 0, 100, 5, s.q, v => { s.q = +v; go('stage'); }), cr = choice('إيقاف المضخة', [['0', 'فجأة'], ['1', 'بالتدريج']], s.r, v => { s.r = v; st = 0; go('ham'); }), cp = slider('ضغط المضخة', 'bar', 0, 70, 5, s.p, v => { s.p = +v; go('ro'); });
  return {
    el, controls: [cm, cq, cr, cp],
    set(o) { Object.assign(s, o); st = 0; cm.set(s.m); cq.set(s.q); cr.set(s.r); cp.set(s.p); },
    frame(dt) {
      t += dt; for (const k of ['stage', 'ham', 'ro']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none'; $('.m1', el).style.fill = '';
      if (s.m === 'stage') {
        const n = Math.ceil(s.q / 34), last = n ? (s.q - (n - 1) * 33.4) / 33.4 : 0, h = 110 + 20 * Math.sin(t * 0.5); $('.tl', el).setAttribute('y', 226 - h); $('.tl', el).setAttribute('height', h); el.querySelectorAll('.im').forEach((e, i) => { const v = i < n - 1 ? 1 : i === n - 1 ? 0.4 + last * 0.6 : 0; e.setAttribute('transform', `rotate(${(t * 260 * v) % 360} ${230 + i * 110} 186)`); $('.p' + i, el).style.fill = !v ? 'var(--sheet)' : i === n - 1 ? '#ffd24a' : '#8fe0ae'; });
        text(el, { '.m1': !n ? 'لا طلب: كلها متوقفة' : n === 1 ? 'مضخة واحدة تكفي' : n === 2 ? 'تعمل مضختان' : 'تعمل المضخات الثلاث', '.m2': 'الصفراء تضبط سرعتها، والخضراء بسرعتها الكاملة', '.m3': 'ويتبدل ترتيبها كل يوم لتتساوى ساعات عملها' });
      } else if (s.m === 'ham') {
        st = (st + dt) % 7; const soft = s.r === '1', T0 = 1.4, u = st - T0; let v = st < T0 ? 1 : soft ? Math.max(0, 1 - u / 3) : 0, pr = 0; if (u > 0) pr = soft ? 0.18 * Math.sin(Math.min(3.14, u)) : Math.exp(-u * 0.55) * Math.cos(u * 4.2); $('.fl', el).style.strokeDashoffset = -(st < T0 ? st : soft ? T0 + u - Math.min(u, 3) ** 2 / 6 : T0) * 130; $('.vv', el).style.opacity = v < 0.05 ? 1 : 0.25; const w = Math.abs((u * 1.337) % 2 - 1), x = 556 - 510 * (u > 0 ? 1 - w : 0); $('.wv', el).setAttribute('d', !soft && u > 0 && u < 4.5 ? `M${x} 170H${Math.min(556, x + 34)}` : ''); $('.nd', el).setAttribute('transform', `rotate(${(pr * 75).toFixed(1)} 300 78)`); if (!soft && u > 0 && u < 3) $('.m1', el).style.fill = 'var(--bad)';
        text(el, { '.m1': st < T0 ? 'الماء يجري' : soft ? 'توقف بهدوء' : 'موجة ضغط تضرب الأنبوب', '.m2': 'عمود الماء ثقيل كقطار، ولا يقف في لحظة', '.m3': 'العلاج: بادئ ناعم أو مغير سرعة، أو خزان امتصاص' });
      } else {
        const v = Math.max(0, s.p - 27) / 43; $('.ri', el).setAttribute('transform', `rotate(${(t * s.p * 5) % 360} 80 146)`); el.querySelectorAll('.sa rect').forEach((n, i) => { const bx = 170 + (i * 47) % 145, by = 74 + (i * 61) % 136; n.setAttribute('x', bx + 7 * Math.sin(t * 1.4 + i)); n.setAttribute('y', by + 6 * Math.cos(t * 1.1 + i * 2)); }); el.querySelectorAll('.wa circle').forEach((n, i) => { const q = ((v ? t * (0.06 + v * 0.3) : 0) + i / 16) % 1; n.setAttribute('cx', v ? 170 + q * 340 : 170 + q * 150); n.setAttribute('cy', 78 + (i * 71) % 140); });
        if (!v) $('.m1', el).style.fill = 'var(--bad)'; text(el, { '.m1': v ? (v > 0.5 ? 'ماء عذب يعبر الغشاء' : 'يعبر ببطء') : 'الضغط لا يكفي: لا يعبر شيء', '.m2': 'الغشاء يمرر الماء ويمنع الملح', '.m3': 'لا بد أن يتجاوز ضغط المضخة نحو 27 bar لماء البحر' });
      }
    },
  };
}
