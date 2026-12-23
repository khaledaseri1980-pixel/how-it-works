// مركز البيانات: طريقان للتغذية وأثر عطل كل جزء، ثم نسبة PUE.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

export default function () {
  const s = { m: 'path', r: '2n', f: 'none', cool: 40 }; let t = 0;
  const Y = { a: 70, b: 190 }, chain = k => ['شبكة', 'UPS', 'توزيع'].map((n, i) => `<g class="bx ${k}${i}" data-part="${['grid', 'ups', 'pdu'][i]}"><rect x="${30 + i * 145}" y="${Y[k] - 30}" width="100" height="60" rx="10" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="${80 + i * 145}" y="${Y[k] + 7}" text-anchor="middle">${n}</text></g>`).join('');
  const el = board('تغذية مركز البيانات ومؤشر PUE', `
    <g class="v-path">${['a', 'b'].map(k => `<g class="p${k}"><path class="wire" fill="none" d="M130 ${Y[k]}H175M275 ${Y[k]}H320M420 ${Y[k]}H480V${k === 'a' ? 105 : 155}H510"/><g class="on-coil fl${k}"><path class="wire dotflow ci" fill="none" d="M130 ${Y[k]}H175M275 ${Y[k]}H320M420 ${Y[k]}H480V${k === 'a' ? 105 : 155}H510"/></g>${chain(k)}</g>`).join('')}<g data-part="rack"><rect x="510" y="50" width="96" height="160" rx="8" fill="#1a2436" stroke="var(--draw)" stroke-width="5"/>${[0, 1, 2, 3, 4].map(i => `<rect x="522" y="${64 + i * 28}" width="72" height="18" fill="#33425a"/><circle class="led" cx="584" cy="${73 + i * 28}" r="5"/>`).join('')}</g></g>
    <g class="v-pue" data-part="pue"><rect class="q1" x="60" y="100" height="80" fill="#35c46a"/><rect class="q2" y="100" height="80" fill="#4a90e2"/><rect class="q3" y="100" height="80" fill="#e8762d"/><text class="mid l1" y="88" text-anchor="middle">الخوادم</text><text class="mid l2" y="206" text-anchor="middle">التبريد</text><text class="mid l3" y="88" text-anchor="middle">أخرى</text></g>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['path', 'طريق الكهرباء'], ['pue', 'كفاءة المبنى']], s.m, v => { s.m = v; }), cr = choice('التكرار', [['n', 'طريق واحد N'], ['2n', 'طريقان 2N']], s.r, v => { s.r = v; go('path'); }), cf = choice('عطل في الطريق الأول', [['none', 'لا يوجد'], ['0', 'الشبكة'], ['1', 'UPS'], ['2', 'التوزيع']], s.f, v => { s.f = v; go('path'); }), cc = slider('التبريد لكل 100 للخوادم', '%', 5, 90, 5, s.cool, v => { s.cool = +v; go('pue'); });
  return {
    el, controls: [cm, cr, cf, cc],
    set(o) { Object.assign(s, o); cm.set(s.m); cr.set(s.r); cf.set(s.f); cc.set(s.cool); },
    frame(dt) {
      t += dt; let bad = false; for (const k of ['path', 'pue']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'path') {
        const two = s.r === '2n', f = s.f === 'none' ? -1 : +s.f, aOn = f < 1, on = aOn || two; bad = !on; $('.pb', el).style.display = two ? '' : 'none'; $('.fla', el).style.display = aOn ? '' : 'none';
        for (const k of ['a', 'b']) [0, 1, 2].forEach(i => { $(`.${k}${i} rect`, el).style.fill = k === 'a' && i === f ? '#ff8f84' : k === 'a' && f === 0 && i === 1 ? '#ffb020' : 'var(--sheet)'; });
        el.querySelectorAll('.led').forEach((n, i) => { n.style.fill = !on ? '#4a2020' : Math.sin(t * 7 + i * 2) > -0.4 ? '#35c46a' : '#1f5a38'; });
        text(el, { '.m1': !on ? 'انطفأت الخوادم' : f < 0 ? 'الخوادم تعمل' : f === 0 ? 'البطارية تحمل حتى يدور المولد' : 'الطريق الثاني حمل وحده', '.m2': f === 0 ? 'المولد يحتاج عادة نحو 10 إلى 30 s' : two ? 'لكل خادم مزودا قدرة، واحد على كل طريق' : 'أي عطل بعد UPS يوقف كل شيء', '.m3': two ? 'كل طريق مصمم ليحمل الجميع وحده' : 'رخيص، ولا صيانة له دون إطفاء' });
      } else {
        const k = 520 / 210, a = 100 * k, b = s.cool * k, c = 10 * k, P = (110 + s.cool) / 100; $('.q1', el).setAttribute('width', a); $('.q2', el).setAttribute('x', 60 + a); $('.q2', el).setAttribute('width', b); $('.q3', el).setAttribute('x', 60 + a + b); $('.q3', el).setAttribute('width', c); $('.l1', el).setAttribute('x', 60 + a / 2); $('.l2', el).setAttribute('x', 60 + a + b / 2); $('.l3', el).setAttribute('x', 60 + a + b + c / 2);
        text(el, { '.m1': `PUE = ${P.toFixed(2)}`, '.m2': `لكل 1 kWh للخوادم يدفع المبنى ${P.toFixed(2)} kWh`, '.m3': P < 1.3 ? 'مبنى كفء' : P > 1.7 ? 'التبريد يأكل الفاتورة' : 'الأقرب إلى 1 أفضل' });
      }
      $('.m1', el).style.fill = bad ? 'var(--bad)' : '';
    },
  };
}
