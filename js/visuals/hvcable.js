// كابل الجهد العالي الأرضي: طبقاته، وتيار الشحن مع الطول، والمقارنة بالخط الهوائي.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

const LY = [['sheath', 118, '#23282f', 'الغلاف'], ['screen', 104, '#c98a4a', 'الدرع المعدني'], ['semi', 92, '#3a3f47', 'طبقة شبه موصلة'], ['xlpe', 84, '#efe9d8', 'العزل'], ['semi2', 48, '#3a3f47', 'طبقة شبه موصلة'], ['core', 40, '#d9863c', 'الموصل']];
export default function () {
  const s = { m: 'cut', l: 3, k: 20, c: '1' }; let t = 0;
  const el = board('داخل كابل الجهد العالي', `
    <g class="v-cut">${LY.map(([k, r, c]) => `<circle data-part="${k}" class="ly" cx="190" cy="134" r="${r}" fill="${c}" stroke="var(--draw)" stroke-width="2"/>`).join('')}<g fill="#f0b070">${[...Array(19)].map((_, i) => { const a = i < 1 ? 0 : i < 7 ? (i - 1) * 60 : (i - 7) * 30, R = i < 1 ? 0 : i < 7 ? 14 : 28; return `<circle cx="${190 + R * Math.cos(a * Math.PI / 180)}" cy="${134 + R * Math.sin(a * Math.PI / 180)}" r="6" stroke="#8a4f1c" stroke-width="1.5"/>`; }).join('')}</g><path class="ld" stroke="var(--or)" stroke-width="4"/><text class="big ln" x="520" y="128" text-anchor="middle"></text></g>
    <g class="v-cap"><g data-part="cap"><path d="M60 80H580M60 170H580" stroke="var(--draw)" stroke-width="6"/><rect class="cb" x="60" y="86" height="78" fill="#5cb8ff" opacity=".35"/>${[...Array(13)].map((_, i) => `<path class="ca" d="M${80 + i * 40} 88V162" stroke="#2f7fe0" stroke-width="4"/>`).join('')}</g><rect x="60" y="206" width="520" height="34" rx="6" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><rect class="br" x="63" y="209" height="28" rx="4"/></g>
    <g class="v-vs"><path d="M20 160H620" stroke="#5d8f3c" stroke-width="7"/><g data-part="line"><path d="M110 160L140 30L170 160M100 56H180M120 116H160" fill="none" stroke="var(--draw)" stroke-width="5"/><path d="M20 72Q60 84 104 62M176 62Q240 90 300 72" fill="none" stroke="var(--or)" stroke-width="4"/></g><rect x="340" y="164" width="280" height="92" fill="#a98458" opacity=".5"/><g data-part="trench">${[420, 480, 540].map(x => `<circle cx="${x}" cy="222" r="17" fill="#23282f" stroke="var(--draw)" stroke-width="3"/><circle cx="${x}" cy="222" r="7" fill="#d9863c"/>`).join('')}<path d="M390 192H570" stroke="#e0b000" stroke-width="7"/></g></g>
    <text class="big m1" x="320" y="310" text-anchor="middle"></text><text class="mid m2" x="320" y="350" text-anchor="middle"></text><text class="mid m3" x="320" y="386" text-anchor="middle"></text>`);
  const D = { sheath: 'يمنع الماء والصدأ والخدش', screen: 'مؤرض: يحبس المجال ويحمل تيار العطل', semi: 'تملس السطح فلا تبقى فراغات هواء', xlpe: 'بولي إيثيلين متشابك، يحمل الجهد كله', semi2: 'تملس حواف الأسلاك المجدولة', core: 'نحاس أو ألمنيوم مجدول' };
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['cut', 'الطبقات'], ['cap', 'طول الكابل'], ['vs', 'فوق أم تحت؟']], s.m, v => { s.m = v; }), cl = slider('الطبقة، من الخارج إلى الداخل', '', 1, 6, 1, s.l, v => { s.l = +v; go('cut'); }), ck = slider('طول الكابل', 'km', 0, 100, 5, s.k, v => { s.k = +v; go('cap'); });
  return {
    el, controls: [cm, cl, ck],
    set(o) { Object.assign(s, o); cm.set(s.m); cl.set(s.l); ck.set(s.k); },
    frame(dt) {
      t += dt; for (const k of ['cut', 'cap', 'vs']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'cut') {
        const L = LY[s.l - 1], r = L[1] - 5; el.querySelectorAll('.ly').forEach((n, i) => { n.style.stroke = i === s.l - 1 ? 'var(--or)' : ''; n.style.strokeWidth = i === s.l - 1 ? 7 : 2; }); $('.ld', el).setAttribute('d', `M${190 + r * 0.9} ${134 - r * 0.42}L360 118H405`); text(el, { '.ln': L[3], '.m1': D[L[0]], '.m2': `الطبقة ${s.l} من 6`, '.m3': 'المقاسات ليست بنسبها الحقيقية' });
      } else if (s.m === 'cap') {
        const f = Math.min(1, s.k / 70), u = Math.sqrt(Math.max(0, 1 - f * f)); $('.cb', el).setAttribute('width', 5.2 * s.k); el.querySelectorAll('.ca').forEach((n, i) => { n.style.display = i * 40 + 20 <= 5.2 * s.k ? '' : 'none'; n.style.opacity = 0.5 + 0.5 * Math.sin(t * 6); }); $('.br', el).setAttribute('width', Math.max(0, 514 * u)); $('.br', el).style.fill = u > 0.8 ? '#35c46a' : u > 0.4 ? '#ffb020' : '#e03a2f'; $('.m1', el).style.fill = u < 0.4 ? 'var(--bad)' : '';
        text(el, { '.m1': u > 0 ? `يبقى للحمل ${Math.round(u * 100)}% من سعة الكابل` : 'امتلأ الكابل بتيار شحنه وحده', '.m2': 'الكابل مكثف طويل، يشحن ويفرغ كل دورة', '.m3': 'مثال لكابل حده 70 km. فوق ذلك مفاعلات أو تيار مستمر' });
      } else text(el, { '.m1': 'الهوائي أرخص، والأرضي أخفى', '.m2': 'عطل الهوائي يرى ويصلح في ساعات، والأرضي قد يأخذ أسابيع', '.m3': 'التراب يحبس الحرارة، فيحتاج الأرضي موصلًا أغلظ' });
      if (s.m !== 'cap') $('.m1', el).style.fill = '';
    },
  };
}
