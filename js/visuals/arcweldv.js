// قوس اللحام: جهد بلا حمل، ثم قوس بجهد قليل وتيار كبير، ثم فرن يصهر الخردة بالفكرة نفسها.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const M = { idle: [70, 0, 'قبل القوس: 70 V ولا تيار', 'أخطر لحظة على العامل، لأن الجهد في أعلاه'], arc: [23, 125, 'القوس يعمل: 23 V و 125 A', 'نحو 2.9 kW في نقطة أصغر من حبة حمص'], stick: [2, 180, 'التصق القضيب: 180 A', 'قصر، لكن الآلة تحد التيار ولا تحترق'], vrd: [20, 0, 'خافض الجهد: 20 V في الانتظار', 'يرتفع وحده حين يلمس القضيب المعدن'], eaf: [700, 60000, 'فرن القوس: خردة تصير فولاذًا', 'نحو 400 إلى 500 kWh لكل طن'] };
export default function () {
  const s = { m: 'arc' }; let t = 0;
  const el = board('اللحام بالقوس وفرن القوس', `<g class="w"><g data-part="src"><rect x="40" y="96" width="170" height="150" rx="12" fill="#2f7de0" stroke="var(--draw)" stroke-width="5"/><rect x="58" y="114" width="134" height="76" rx="6" fill="#dfeee0" stroke="var(--draw)" stroke-width="3"/><text class="big vv" x="125" y="144" text-anchor="middle" style="fill:#0e1a2e"></text><text class="big aa" x="125" y="178" text-anchor="middle" style="fill:#0e1a2e"></text></g>
    <path d="M210 214C290 220 300 40 420 62L446 78M84 246V270H560V236" fill="none" stroke="var(--draw)" stroke-width="7"/><path class="cu" d="M210 214C290 220 300 40 420 62L446 78" fill="none" stroke="#f57c14" stroke-width="4" stroke-dasharray="6 12"/>
    <g data-part="work"><rect x="350" y="214" width="250" height="24" fill="#8d949c" stroke="var(--draw)" stroke-width="4"/><path class="bead" d="M480 214q10-12 20 0 10-12 20 0 10-12 20 0 10-12 20 0z" fill="#c9a64a" stroke="var(--draw)" stroke-width="3"/></g>
    <g class="rod" data-part="rod"><path d="M440 66l30 24" stroke="#23272e" stroke-width="20" stroke-linecap="round"/><path d="M458 86L474 196" stroke="#d9c7a0" stroke-width="13"/><path d="M458 86L475 202" stroke="#8d949c" stroke-width="5"/></g>
    <g class="ar" data-part="arc"><circle class="hal" cx="477" cy="206" r="46" fill="#bfe3ff" opacity=".5"/><circle cx="477" cy="206" r="14" fill="#fff"/></g></g>
    <g class="f" data-part="eaf"><path d="M200 130H440V214q0 50-60 50H260q-60 0-60-50z" fill="#b98f62" stroke="var(--draw)" stroke-width="6"/><path class="ml" d="M214 196H426V214q0 38-50 38H264q-50 0-50-38z" fill="#ff7a1f"/><path d="M190 130q130-44 260 0z" fill="#8d949c" stroke="var(--draw)" stroke-width="5"/>${[266, 320, 374].map(x => `<rect x="${x - 9}" y="24" width="18" height="146" fill="#23272e" stroke="var(--draw)" stroke-width="2"/><circle class="fa" cx="${x}" cy="184" r="17" fill="#fff"/>`).join('')}</g>
    <text class="big m1" x="320" y="328" text-anchor="middle"></text><text class="mid m2" x="320" y="378" text-anchor="middle"></text>`);
  const c = choice('الحالة', [['idle', 'انتظار'], ['arc', 'قوس'], ['stick', 'التصاق'], ['vrd', 'خافض الجهد'], ['eaf', 'فرن القوس']], s.m, v => { s.m = v; });
  return {
    el, controls: [c], set(o) { Object.assign(s, o); c.set(s.m); },
    frame(dt) {
      t += dt; const [v, a, m1, m2] = M[s.m], f = s.m === 'eaf', on = s.m === 'arc', fl = 0.75 + 0.25 * Math.sin(t * 37) * Math.sin(t * 13);
      $('.w', el).style.display = f ? 'none' : ''; $('.f', el).style.display = f ? '' : 'none'; $('.ar', el).style.opacity = on ? fl.toFixed(2) : 0; $('.cu', el).style.opacity = a ? 1 : 0; $('.cu', el).style.strokeDashoffset = (-t * 60).toFixed(1); $('.bead', el).style.opacity = on ? 1 : 0.2;
      $('.rod', el).setAttribute('transform', `translate(0 ${s.m === 'stick' ? 12 : on ? 0 : -30})`); $('.ml', el).style.opacity = fl.toFixed(2); el.querySelectorAll('.fa').forEach((q, i) => { q.style.opacity = (0.6 + 0.4 * Math.sin(t * 31 + i * 2)).toFixed(2); });
      text(el, { '.vv': `${v} V`, '.aa': `${a} A`, '.m1': m1, '.m2': m2 });
    },
  };
}
