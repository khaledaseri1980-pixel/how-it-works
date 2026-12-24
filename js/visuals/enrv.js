// إدارة الطاقة: نقل الحمل من الذروة، وكلفة الكيلوواط ساعة، والسيارة تغذي البيت.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

const base = [38, 34, 32, 32, 36, 52, 74, 96, 90, 62, 50, 42];
export default function () {
  const s = { m: 'peak', k: 0, c: 'sun', h: 'cut' }; let t = 0;
  const el = board('متى تستهلك أهم أحيانًا من كم تستهلك', `
    <g class="v-peak" data-part="peak"><path d="M50 250H610M50 250V40" stroke="var(--draw)" stroke-width="4"/>${base.map((_, i) => `<rect class="b${i}" x="${62 + i * 45}" width="34" rx="4"/>`).join('')}<path class="pk" stroke="#e03a2f" stroke-width="4" stroke-dasharray="10 6"/><text class="mid pkt" x="190" text-anchor="middle"></text></g>
    <g class="v-cost" data-part="cost"><path d="M90 250H560" stroke="var(--draw)" stroke-width="4"/>${[['c0', '#5cb8ff', 'البناء'], ['c1', '#ffb020', 'الوقود'], ['c2', '#7fd99a', 'الصيانة']].map(([c, f, n], i) => `<rect class="${c}" x="160" width="130" fill="${f}" stroke="var(--draw)" stroke-width="3"/><rect x="380" y="${70 + i * 46}" width="30" height="30" rx="5" fill="${f}" stroke="var(--draw)" stroke-width="3"/><text class="mid" x="470" y="${93 + i * 46}" text-anchor="middle">${n}</text>`).join('')}</g>
    <g class="v-v2h"><g data-part="car"><path d="M40 210V170L80 130H190L225 170H250V210z" fill="#5cb8ff" stroke="var(--draw)" stroke-width="5"/><circle cx="85" cy="212" r="22" fill="#2b3340"/><circle cx="205" cy="212" r="22" fill="#2b3340"/><rect x="104" y="176" width="80" height="22" rx="4" fill="#fff"/><rect class="soc" x="106" y="178" height="18" fill="#35c46a"/></g><g data-part="gate"><rect x="330" y="140" width="56" height="70" rx="8" fill="#ffd24a" stroke="var(--draw)" stroke-width="4"/><path class="gt" stroke="#0e1a2e" stroke-width="7"/></g><path d="M250 190H330M386 175H440M358 140V40H610" fill="none" stroke="var(--draw)" stroke-width="5"/><g data-part="home"><path d="M440 236V130L520 76L600 130V236z" fill="#ffe9a8" stroke="var(--draw)" stroke-width="5"/><rect class="wd" x="490" y="146" width="60" height="50" stroke="var(--draw)" stroke-width="4"/></g><circle class="e0" r="7" fill="#35c46a"/><circle class="e1" r="7" fill="#35c46a"/><text class="mid" x="470" y="30" text-anchor="middle">الشبكة</text></g>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['peak', 'ذروة اليوم'], ['cost', 'كلفة الكيلوواط'], ['v2h', 'السيارة والبيت']], s.m, v => { s.m = v; }), ck = slider('ننقل من الذروة', '%', 0, 40, 5, s.k, v => { s.k = v; go('peak'); }), cc = choice('المحطة', [['sun', 'شمسية'], ['gas', 'غازية'], ['pk', 'غازية للذروة فقط']], s.c, v => { s.c = v; go('cost'); }), ch = choice('الشبكة', [['on', 'موجودة'], ['cut', 'انقطعت']], s.h, v => { s.h = v; go('v2h'); });
  return {
    el, controls: [cm, ck, cc, ch],
    set(o) { Object.assign(s, o); cm.set(s.m); ck.set(s.k); cc.set(s.c); ch.set(s.h); },
    frame(dt) {
      t += dt; for (const k of ['peak', 'cost', 'v2h']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'peak') {
        const f = s.k / 100, mv = [6, 7, 8].map(i => base[i] * f), sum = mv.reduce((a, b) => a + b, 0), v = base.map((x, i) => i >= 6 && i <= 8 ? x - mv[i - 6] : i < 5 ? x + sum / 5 : x), mx = Math.max(...v);
        v.forEach((x, i) => { const n = $('.b' + i, el), h = x * 2; n.setAttribute('y', 250 - h); n.setAttribute('height', h); n.style.fill = x > 70 ? '#e03a2f' : i < 5 && f ? '#35c46a' : '#5cb8ff'; }); $('.pk', el).setAttribute('d', `M50 ${250 - mx * 2}H610`); $('.pkt', el).setAttribute('y', 238 - mx * 2);
        text(el, { '.pkt': `الذروة ${Math.round(mx)} kW`, '.m1': f ? `الطاقة نفسها، والذروة أقل ${Math.round((1 - mx / 96) * 100)}%` : 'ثلاث فترات تحدد حجم كل شيء', '.m2': 'المحول والكابل والمحطة تُشترى لأعلى لحظة لا للمتوسط', '.m3': 'كل عمود ساعتان، والأخضر حمل نقلناه إلى الليل. مثال للتوضيح' });
      } else if (s.m === 'cost') {
        const q = { sun: [150, 0, 22], gas: [48, 92, 16], pk: [168, 118, 30] }[s.c], u = 0.62; let y = 250; q.forEach((h, i) => { const n = $('.c' + i, el); y -= h * u; n.setAttribute('y', y); n.setAttribute('height', h * u); });
        text(el, { '.m1': { sun: 'تدفع أول يوم، ثم لا وقود', gas: 'بناؤها أرخص، ووقودها كل يوم', pk: 'تعمل ساعات قليلة فتغلو كل ساعة' }[s.c], '.m2': 'نجمع كل ما ندفعه في عمرها ونقسمه على كل ما أنتجته', '.m3': 'الأطوال للتوضيح. والرقم الحقيقي يتبع البلد والسنة' });
      } else {
        const cut = s.h === 'cut'; $('.soc', el).setAttribute('width', cut ? 76 - t * 2 % 50 : 30 + t * 4 % 46); $('.gt', el).setAttribute('d', cut ? 'M345 150L371 168' : 'M358 144V176'); $('.wd', el).setAttribute('fill', '#ffd24a');
        ['.e0', '.e1'].forEach((c, i) => { const p = (t * 0.5 + i / 2) % 1, n = $(c, el), out = [250 + p * 190, p < 0.42 ? 190 : 175], inn = i ? [610 - p * 252, 40] : [330 - p * 80, 190], a = cut ? out : inn; n.setAttribute('cx', a[0]); n.setAttribute('cy', a[1]); });
        text(el, { '.m1': cut ? 'السيارة تضيء البيت' : 'السيارة تشحن من الشبكة', '.m2': cut ? '⁦60 kWh⁩ مع حمل ⁦2 kW⁩: نحو 30 ساعة' : 'والأفضل ليلًا، بعيدًا عن الذروة', '.m3': cut ? 'المفتاح الأصفر يعزل الشارع أولًا، وإلا كهربت من يصلحه' : 'تحتاج سيارة وشاحنًا يدعمان الاتجاهين' });
      }
    },
  };
}
