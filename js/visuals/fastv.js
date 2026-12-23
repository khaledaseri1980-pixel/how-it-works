// شحن السيارة: الزمن مع القدرة، ومنحنى الشحن، ومكان المقوّم.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

const PW = [2, 7, 22, 50, 150, 350], MAX = 170, acc = soc => soc < 10 ? 120 + soc * 5 : soc < 45 ? MAX : soc < 80 ? MAX - (soc - 45) * 2.7 : Math.max(6, 75 - (soc - 80) * 3.6);
export default function () {
  const s = { m: 'curve', p: 4, c: '1' }; let t = 0, soc = 10, min = 0;
  const X = q => 70 + q * 5.2, Y = p => 240 - p * 1.05; let cv = ''; for (let q = 0; q <= 100; q += 1) cv += `${q ? 'L' : 'M'}${X(q)} ${Y(acc(q)).toFixed(1)}`;
  const car = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 60V36Q4 30 24 28L52 6H112L142 28Q170 30 172 44V60z" fill="var(--blue)" stroke="var(--draw)" stroke-width="4"/><circle cx="38" cy="62" r="17" fill="#3a414b" stroke="var(--draw)" stroke-width="4"/><circle cx="134" cy="62" r="17" fill="#3a414b" stroke="var(--draw)" stroke-width="4"/></g>`;
  const el = board('كيف تشحن السيارة بسرعة', `
    <g class="v-curve"><path d="M70 40V240H600" fill="none" stroke="var(--draw)" stroke-width="4"/><path d="M${X(80)} 50V240" stroke="var(--steel)" stroke-width="3" stroke-dasharray="7 6"/><g data-part="curve"><path d="${cv}" fill="none" stroke="var(--steel)" stroke-width="4" stroke-dasharray="9 7"/><path class="act" fill="none" stroke="var(--or)" stroke-width="6"/></g><circle data-part="soc" class="dt" r="11" fill="#ffd24a" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="80" y="32">kW</text>${[0, 20, 40, 60, 80, 100].map(q => `<text class="mid" x="${X(q)}" y="262" text-anchor="middle">${q}%</text>`).join('')}</g>
    <g class="v-where"><path class="wire" d="M150 120H410"/><g class="on-coil"><path class="wire dotflow ci" d="M150 120H410"/></g><g data-part="station"><rect x="60" y="30" width="110" height="200" rx="10" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><rect class="r1" x="76" y="96" width="78" height="50" rx="6" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="115" y="60" text-anchor="middle">المحطة</text></g><g data-part="car" transform="translate(385 88) scale(1.25)">${car(0, 0)}</g><rect data-part="obc" class="r2" x="412" y="124" width="54" height="38" rx="6" stroke="var(--draw)" stroke-width="4"/><rect data-part="bat" x="486" y="124" width="76" height="38" rx="6" fill="#35c46a" stroke="var(--draw)" stroke-width="4"/><text class="mid ck" x="282" y="100" text-anchor="middle"></text><text class="mid" x="282" y="156" text-anchor="middle">الكابل</text></g>
    <text class="big m1" x="320" y="308" text-anchor="middle"></text><text class="mid m2" x="320" y="348" text-anchor="middle"></text><text class="mid m3" x="320" y="384" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['curve', 'منحنى الشحن'], ['where', 'أين يحول التيار؟']], s.m, v => { s.m = v; }), cp = choice('قدرة الشاحن kW', PW.map((p, i) => [String(i), String(p)]), String(s.p), v => { s.p = +v; soc = 10; min = 0; go('curve'); }), cc = choice('نوع الشحن', [['0', 'متناوب AC'], ['1', 'مستمر DC']], s.c, v => { s.c = v; go('where'); });
  return {
    el, controls: [cm, cp, cc],
    set(o) { Object.assign(s, o); soc = 10; min = 0; cm.set(s.m); cp.set(String(s.p)); cc.set(s.c); },
    frame(dt) {
      t += dt; for (const k of ['curve', 'where']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'curve') {
        const P = PW[+s.p], f = q => Math.min(P, acc(q)); let T = 0, T2 = 0; for (let q = 10; q < 100; q++) { const h = 0.6 / f(q); if (q < 80) T += h; else T2 += h; } soc += dt * (soc < 80 ? 14 : 7); if (soc > 104) soc = 10; const q = Math.min(100, soc); let d = ''; for (let x = 10; x <= q; x++) d += `${x > 10 ? 'L' : 'M'}${X(x)} ${Y(f(x)).toFixed(1)}`; $('.act', el).setAttribute('d', d); $('.dt', el).setAttribute('cx', X(q)); $('.dt', el).setAttribute('cy', Y(f(q))); const tx = h => h >= 1.5 ? `${h.toFixed(1)} ساعة` : `${Math.round(h * 60)} دقيقة`;
        text(el, { '.m1': `من 10% إلى 80%: ${tx(T)}`, '.m2': `ومن 80% إلى 100%: ${tx(T2)}`, '.m3': P > MAX ? 'السيارة هي الحد هنا، لا الشاحن. مثال: بطارية 60 kWh' : P < 60 ? 'الشاحن هو الحد هنا. مثال: بطارية 60 kWh' : 'فوق 80% تبطئ البطارية لتحمي نفسها. مثال: 60 kWh' });
      } else {
        const dc = s.c === '1'; $('.r1', el).style.fill = dc ? '#ffb020' : 'var(--sheet)'; $('.r2', el).style.fill = dc ? 'var(--sheet)' : '#ffb020'; $('.r2', el).style.opacity = dc ? 0.45 : 1; $('.r1', el).style.opacity = dc ? 1 : 0.35;
        text(el, { '.ck': dc ? 'DC' : 'AC', '.m1': dc ? 'المحول في المحطة: كبير وقوي' : 'المحول في السيارة: صغير وخفيف', '.m2': dc ? 'يذهب التيار إلى البطارية مباشرة' : 'لذلك لا يتجاوز الشحن قدرته، نحو 7 إلى 22 kW', '.m3': 'البرتقالي هو ما يحول المتناوب إلى مستمر' });
      }
    },
  };
}
