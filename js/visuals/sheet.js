// ورقتا مخطط: القدرة والتحكم. الأعمدة مرقمة، وتحت الملف يُكتب أين تماساته.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const SAY = { K1: ['K1', 'ملفه في العمود 7، وتماساته في 2 و6. كلها قطعة واحدة في اللوحة'], w12: ['السلك 12', 'رقم واحد لكل نقطة موصول بعضها ببعض، ولو تفرعت'], S1: ['S1 وS2', 'زر الإيقاف مغلق عادة، وزر التشغيل مفتوح عادة'], X1: ['X1', 'أطراف التوصيل بين اللوحة والخارج، مرقمة بالترتيب'], F1: ['F1 وQ1', 'حماية المحرك، وتماس F1 المساعد يفصل دائرة التحكم'] };
export default function () {
  const s = { find: 'K1' };
  let t = 0;
  const no = (x, y) => `<path class="wire" d="M${x} ${y - 24}V${y - 10}L${x - 14} ${y - 8}M${x} ${y + 12}V${y + 26}"/><path class="wire" d="M${x - 15} ${y - 12}L${x} ${y + 12}"/>`, nc = (x, y) => `<path class="wire" d="M${x} ${y - 24}V${y - 10}H${x + 12}M${x} ${y + 12}V${y + 26}M${x + 13} ${y - 14}L${x} ${y + 12}"/>`;
  const el = board('ورقة مخطط بأعمدة مرقمة: محرك على اليسار ودائرة تحكم على اليمين', `
    <g data-part="grid"><path stroke="var(--draw)" stroke-width="2" d="M20 14H620V398H20zM20 42H620"/>${[1, 2, 3, 4, 5, 6, 7, 8].map(k => `<text class="sm" x="${k * 75 - 25}" y="34" text-anchor="middle">${k}</text><path stroke="var(--rule)" d="M${12 + k * 75} 42V398"/>`).join('')}</g>
    <g data-part="K1" class="k K1">${[96, 124, 152].map(x => no(x, 190)).join('')}<path stroke="var(--draw)" stroke-dasharray="5 5" stroke-width="2" d="M84 188H146"/><text class="mid" x="40" y="196">K1</text>${no(430, 200)}<text class="mid" x="438" y="224">K1</text><rect class="gap" x="490" y="292" width="60" height="32"/><text class="mid" x="582" y="315" text-anchor="middle">K1</text><text class="sm" x="520" y="354" text-anchor="middle">2 · 6</text></g>
    <g data-part="F1" class="k F1">${[96, 124, 152].map(x => no(x, 100)).join('')}<path stroke="var(--draw)" stroke-dasharray="5 5" stroke-width="2" d="M84 98H146"/><text class="mid" x="40" y="106">Q1</text><rect class="gap" x="84" y="232" width="82" height="30"/><path class="wire" d="M96 262V276M124 262V276M152 262V276M96 216V232M124 216V232M152 216V232"/><text class="mid" x="40" y="254">F1</text>${nc(340, 90)}<text class="mid" x="358" y="106">F1</text></g>
    <g data-part="S1" class="k S1">${nc(340, 150)}<text class="mid" x="358" y="168">S1</text>${no(340, 210)}<text class="mid" x="290" y="216">S2</text></g>
    <g data-part="X1" class="k X1">${[96, 124, 152].map((x, i) => `<circle class="term" cx="${x}" cy="286" r="8"/><text class="sm" x="${x}" y="314" text-anchor="middle">${i + 1}</text>`).join('')}<text class="mid" x="40" y="294">X1</text><circle class="gap" cx="124" cy="358" r="30"/><path class="wire" d="M96 320V346M124 318V328M152 320V346"/><text class="mid" x="124" y="365" text-anchor="middle">M1</text></g>
    <path class="wire" d="M96 52V76M124 52V76M152 52V76M96 126V166M124 126V166M152 126V166M340 52V66M340 116V126M520 324V384H240"/>
    <g data-part="w12" class="k w12"><path class="wire w12p" d="M340 236V262H520V292M430 226V262"/><path class="wire" d="M340 176V186M340 180H430V176"/><text class="mid nu" x="470" y="252">12</text></g>
    <text class="mid m1" x="24" y="426"></text>`);
  const c = choice('ابحث عن', [['K1', 'K1'], ['w12', 'السلك 12'], ['S1', 'الأزرار'], ['F1', 'الحماية'], ['X1', 'الأطراف']], s.find, v => { s.find = v; });
  return {
    el, controls: [c],
    set(o) { Object.assign(s, o); c.set(s.find); },
    frame(dt) { t += dt; const on = 0.75 + 0.25 * Math.sin(t * 5); el.querySelectorAll('.k').forEach(g => { const h = g.classList.contains(s.find); g.style.opacity = h ? on : 0.45; g.style.setProperty('--draw', h ? 'var(--ortext)' : ''); if (!h) g.style.removeProperty('--draw'); }); text(el, { '.m1': SAY[s.find][1] }); $('.nu', el).style.fontWeight = s.find === 'w12' ? 700 : 400; },
  };
}
