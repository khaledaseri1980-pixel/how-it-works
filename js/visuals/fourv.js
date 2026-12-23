// تحليل الإشارات: بناء موجة مربعة من جيبيات، ثم أخذ العينات والتزييف.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

export default function () {
  const s = { m: 'sum', n: 1, fs: 9 }; let t = 0;
  const C = ['#e8762d', '#2f7fe0', '#35c46a', '#c65bd6', '#e0b000', '#e03a2f', '#20b0b0', '#8f7be0'];
  const el = board('تركيب الإشارة وأخذ عيناتها', `
    <g class="v-sum"><path d="M30 130H400" stroke="var(--steel)" stroke-width="2"/><g class="ps" data-part="parts" fill="none" stroke-width="2.5"></g><path data-part="sum" class="sw" fill="none" stroke="var(--draw)" stroke-width="6"/><g data-part="spec"><path d="M440 236H624" stroke="var(--draw)" stroke-width="4"/>${C.map((c, i) => `<rect class="sb" x="${446 + i * 22}" width="15" fill="${c}"/><text class="mid" x="${453 + i * 22}" y="258" text-anchor="middle" style="font-size:14px">${2 * i + 1}</text>`).join('')}</g></g>
    <g class="v-samp"><path data-part="real" class="rl" fill="none" stroke="var(--blue)" stroke-width="4"/><path data-part="alias" class="al" fill="none" stroke="var(--or)" stroke-width="5" stroke-dasharray="12 8"/><g data-part="dots" class="ds" fill="#ffd24a" stroke="var(--draw)" stroke-width="3"></g></g>
    <text class="big m1" x="320" y="308" text-anchor="middle"></text><text class="mid m2" x="320" y="348" text-anchor="middle"></text><text class="mid m3" x="320" y="384" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['sum', 'بناء الموجة'], ['samp', 'أخذ العينات']], s.m, v => { s.m = v; }), cn = slider('عدد الموجات المجموعة', '', 1, 8, 1, s.n, v => { s.n = +v; go('sum'); }), cf = slider('عينات في الثانية لموجة 6 Hz', '', 5, 40, 1, s.fs, v => { s.fs = +v; go('samp'); });
  const plot = (f, a, b) => { let d = ''; for (let x = a; x <= b; x += 3) d += `${x > a ? 'L' : 'M'}${x} ${f(x).toFixed(1)}`; return d; };
  return {
    el, controls: [cm, cn, cf],
    set(o) { Object.assign(s, o); cm.set(s.m); cn.set(s.n); cf.set(s.fs); },
    frame(dt) {
      t += dt; let bad = false; for (const k of ['sum', 'samp']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'sum') {
        const w = x => (x - 30) / 370 * Math.PI * 4 - t * 1.4, K = [...Array(s.n)].map((_, i) => 2 * i + 1); $('.ps', el).innerHTML = K.map((k, i) => `<path d="${plot(x => 130 - 88 * Math.sin(k * w(x)) / k, 30, 400)}" stroke="${C[i]}"/>`).join(''); $('.sw', el).setAttribute('d', plot(x => 130 - 88 * K.reduce((a, k) => a + Math.sin(k * w(x)) / k, 0), 30, 400)); el.querySelectorAll('.sb').forEach((n, i) => { const h = i < s.n ? 190 / (2 * i + 1) : 0; n.setAttribute('y', 234 - h); n.setAttribute('height', h); });
        text(el, { '.m1': s.n === 1 ? 'موجة جيبية واحدة' : s.n < 5 ? `${s.n} موجات: بدأت تتربع` : 'تكاد تصير مربعة', '.m2': 'الموجة المربعة = 1 و3 و5 و7… وكل واحدة أصغر', '.m3': 'اليسار الإشارة في الزمن، واليمين مكوناتها' });
      } else {
        const f0 = 6, X = u => 30 + u * 580, ph = t * 0.6, r = u => 130 - 86 * Math.sin(2 * Math.PI * f0 * u + ph), k = Math.round(f0 / s.fs), fa = f0 - k * s.fs; bad = s.fs <= 12; $('.rl', el).setAttribute('d', plot(x => r((x - 30) / 580), 30, 610)); $('.al', el).setAttribute('d', bad ? plot(x => 130 - 86 * Math.sin(2 * Math.PI * fa * (x - 30) / 580 + ph), 30, 610) : ''); $('.ds', el).innerHTML = [...Array(s.fs + 1)].map((_, i) => `<circle cx="${X(i / s.fs).toFixed(1)}" cy="${r(i / s.fs).toFixed(1)}" r="7"/>`).join('');
        text(el, { '.m1': s.fs === 12 ? 'على الحد تمامًا: لا يوثق به' : bad ? `الجهاز يرى ${Math.abs(fa)} Hz بدل 6` : 'العينات تكفي لمعرفة الموجة', '.m2': bad ? 'النقاط صحيحة، والموجة البرتقالية وهم يمر بها كلها' : 'أكثر من ضعف أعلى تردد: لا التباس', '.m3': 'لهذا تبدو عجلة السيارة في التصوير تدور عكسًا' });
      }
      $('.m1', el).style.fill = bad ? 'var(--bad)' : '';
    },
  };
}
