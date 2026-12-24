// الهيدروجين: كهرباء تشق الماء، وخزان، وخلية وقود تعيد الكهرباء. كم يبقى في آخر الطريق؟
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const M = { split: ['شق الماء: 55 kWh تعطي كيلوغرامًا', 'تصعد فقاعات الهيدروجين وتُجمع وحدها'], tank: ['الضغط في الخزان: نحو 5 kWh أخرى', 'الهيدروجين خفيف جدًا فلا بد أن يُضغط'], cell: ['خلية الوقود: تعيد نحو 18 kWh', 'يخرج ماء وحرارة، ولا دخان ولا لهب'], sum: ['بقي نحو 30 من كل 100', 'بطارية في الطريق نفسه تعيد أكثر من 80'] };
export default function () {
  const s = { m: 'split' }; let t = 0, lv = 0.3;
  const L = (c, d, k) => `<path class="${c}" d="${d}" fill="none" stroke="${k}" stroke-width="6" stroke-dasharray="10 12"/>`;
  const el = board('رحلة الهيدروجين', `<path d="M20 266H620" stroke="var(--draw)" stroke-width="5"/>
    <g data-part="split" class="k0"><path d="M448 120V262H606V120" fill="#9fd4f2" fill-opacity=".6" stroke="var(--draw)" stroke-width="5"/><path d="M527 120V228" stroke="var(--draw)" stroke-width="5" stroke-dasharray="7 6"/><rect x="480" y="150" width="14" height="92" fill="#5b6673"/><rect x="560" y="150" width="14" height="92" fill="#5b6673"/><path d="M487 150V70H512M567 150V70H542" fill="none" stroke="#f57c14" stroke-width="5"/><rect x="510" y="50" width="34" height="38" rx="5" fill="#f3c14b" stroke="var(--draw)" stroke-width="4"/><g class="bb">${Array.from({ length: 12 }, () => '<circle fill="#fff" stroke="#2f7de0" stroke-width="2"/>').join('')}</g><text class="mid" x="466" y="106" text-anchor="middle">H₂</text><text class="mid" x="592" y="106" text-anchor="middle">O₂</text></g>
    ${L('p1', 'M448 134H372', '#2f7de0')}
    <g data-part="tank" class="k1"><rect x="276" y="92" width="96" height="172" rx="44" fill="#dfe6ee" stroke="var(--draw)" stroke-width="5"/><rect class="lv" x="286" width="76" rx="30" fill="#6fb1f2"/><text class="mid" x="324" y="186" text-anchor="middle" style="fill:#0e1a2e">H₂</text></g>${L('p2', 'M276 134H206', '#2f7de0')}
    <g data-part="cell" class="k2"><rect x="92" y="112" width="114" height="112" rx="8" fill="#dfe6ee" stroke="var(--draw)" stroke-width="5"/><rect x="142" y="112" width="14" height="112" fill="#f3e3a0" stroke="var(--draw)" stroke-width="3"/><g class="pr">${[0, 1, 2, 3].map(i => `<circle cy="${134 + i * 24}" r="7" fill="#e4572e"/>`).join('')}</g>${L('ec', 'M182 112V60H116V112', '#f57c14')}<circle class="bu" cx="149" cy="60" r="19" stroke="var(--draw)" stroke-width="4"/><path class="dr" d="M110 226q-10 14 0 18 10-4 0-18z" fill="#2f7de0"/></g>
    <g class="k3" data-part="loss"><rect x="40" y="16" width="560" height="22" rx="11" fill="var(--grid)"/><rect class="lb" y="16" height="22" rx="11" fill="#2f9b57"/></g>
    <text class="big m1" x="320" y="328" text-anchor="middle"></text><text class="mid m2" x="320" y="378" text-anchor="middle"></text>`);
  const c = choice('المرحلة', [['split', 'شق الماء'], ['tank', 'التخزين'], ['cell', 'خلية الوقود'], ['sum', 'كم بقي؟']], s.m, v => { s.m = v; });
  const bb = [...el.querySelectorAll('.bb circle')], pr = [...el.querySelectorAll('.pr circle')]; let w = 560;
  return {
    el, controls: [c], set(o) { Object.assign(s, o); c.set(s.m); },
    frame(dt) {
      t += dt; const all = s.m === 'sum', a = all || s.m === 'split', b = all || s.m === 'tank', u = all || s.m === 'cell';
      [['.k0', a], ['.k1', a || b || u], ['.k2', u], ['.k3', 1]].forEach(([k, v]) => { $(k, el).style.opacity = v ? 1 : 0.3; });
      bb.forEach((q, i) => { const k = (t * 0.5 + i / 12) % 1, h = i % 3 < 2; q.setAttribute('cx', (h ? 474 : 580) + (i * 5) % 13); q.setAttribute('cy', (238 - k * 106).toFixed(1)); q.setAttribute('r', a ? 4 + k * 2 : 0); });
      pr.forEach((q, i) => { const k = (t * 0.6 + i / 4) % 1; q.setAttribute('cx', (194 - k * 88).toFixed(1)); q.style.opacity = u ? 1 : 0; });
      lv += ((s.m === 'cell' ? 0.3 : s.m === 'tank' ? 0.9 : 0.6) - lv) * Math.min(1, dt * 2); $('.lv', el).setAttribute('y', (256 - 152 * lv).toFixed(1)); $('.lv', el).setAttribute('height', (152 * lv).toFixed(1));
      const T = { split: 55 / 60 * 0.61, tank: 0.55, cell: 0.3, sum: 0.3 }[s.m] * 560; w += (T - w) * Math.min(1, dt * 4); $('.lb', el).setAttribute('x', (600 - w).toFixed(1)); $('.lb', el).setAttribute('width', w.toFixed(1));
      $('.p1', el).style.strokeDashoffset = (-t * 40).toFixed(1); $('.p1', el).style.opacity = a || b ? 1 : 0.2; $('.p2', el).style.strokeDashoffset = (-t * 40).toFixed(1); $('.p2', el).style.opacity = u ? 1 : 0.2; $('.ec', el).style.strokeDashoffset = (-t * 50).toFixed(1); $('.bu', el).style.fill = u ? '#ffd24a' : '#8d949c'; $('.dr', el).setAttribute('transform', `translate(0 ${((t * 22) % 18).toFixed(1)})`);
      text(el, { '.m1': M[s.m][0], '.m2': M[s.m][1] });
    },
  };
}
