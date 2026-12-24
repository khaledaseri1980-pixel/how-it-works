// القياس والمعايرة: الدقة والتكرار، والشك في القراءة، وسلسلة الإسناد.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

const R = [[0.2, -0.5], [-0.7, 0.3], [0.5, 0.6], [-0.3, -0.8], [0.9, -0.1], [-0.1, 0.4], [0.4, -0.9], [-0.9, -0.3]], CH = [['تعريف الوحدة', 'ثابت من ثوابت الكون'], ['المعهد الوطني', '0.00001%'], ['مختبر معتمد', '0.002%'], ['مرجع المصنع', '0.02%'], ['جهازك', '0.5%']];
export default function () {
  const s = { m: 'aim', o: 40, w: 20, p: 0.5, r: 400, c: 4 }; let t = 0;
  const el = board('هل تصدق جهازك؟', `
    <g class="v-aim"><g data-part="target">${[[92, '#fff'], [68, '#9cc9ff'], [44, '#ffd24a'], [20, '#e03a2f']].map(([r, c]) => `<circle cx="200" cy="132" r="${r}" fill="${c}" stroke="#0e1a2e" stroke-width="3"/>`).join('')}</g><g data-part="shots">${R.map(() => '<circle class="sh" r="8" fill="#0e1a2e" stroke="#fff" stroke-width="2.5"/>').join('')}</g><text class="mid" x="470" y="76" text-anchor="middle">البعد عن الصواب</text><text class="big ob" x="470" y="112" text-anchor="middle"></text><text class="mid" x="470" y="170" text-anchor="middle">التشتت</text><text class="big wb" x="470" y="206" text-anchor="middle"></text></g>
    <g class="v-unc"><g data-part="read"><rect x="60" y="40" width="200" height="90" rx="12" fill="#c8dcc0" stroke="var(--draw)" stroke-width="5"/><text class="rd" x="160" y="100" text-anchor="middle" style="fill:#0e1a2e;font-size:42px;font-weight:800">230.0</text></g><g data-part="band"><path d="M60 200H580" stroke="var(--draw)" stroke-width="4"/>${[...Array(11)].map((_, i) => `<path d="M${60 + i * 52} 192V208" stroke="var(--draw)" stroke-width="3"/>`).join('')}<rect class="bn" y="168" height="26" rx="6" fill="#ffd24a" stroke="var(--or)" stroke-width="3"/><path d="M320 160V214" stroke="#e03a2f" stroke-width="5"/><text class="mid" x="60" y="234" text-anchor="middle">220</text><text class="mid" x="320" y="238" text-anchor="middle">230</text><text class="mid" x="580" y="234" text-anchor="middle">240</text></g><text class="big un" x="440" y="96" text-anchor="middle"></text></g>
    <g class="v-ch" data-part="chain">${CH.map(([a, b], i) => `<g class="lk l${i}"><rect x="${220 - i * 34}" y="${24 + i * 43}" width="${200 + i * 68}" height="35" rx="8" stroke="var(--draw)" stroke-width="3"/><text x="320" y="${48 + i * 43}" text-anchor="middle" style="font-size:18px;font-weight:800">${a}</text></g>`).join('')}</g>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['aim', 'الدقة والتكرار'], ['unc', 'الشك في القراءة'], ['ch', 'سلسلة المعايرة']], s.m, v => { s.m = v; }), co = slider('انحراف الجهاز', '%', 0, 100, 5, s.o, v => { s.o = +v; go('aim'); }), cw = slider('تشتت القراءات', '%', 5, 100, 5, s.w, v => { s.w = +v; go('aim'); }), cp = slider('دقة الجهاز', '%', 0.1, 3, 0.1, s.p, v => { s.p = +v; go('unc'); }), cc = slider('الحلقة', '', 1, 5, 1, s.c + 1, v => { s.c = v - 1; go('ch'); });
  return {
    el, controls: [cm, co, cw, cp, cc],
    set(o) { Object.assign(s, o); cm.set(s.m); co.set(s.o); cw.set(s.w); cp.set(s.p); cc.set(s.c + 1); },
    frame(dt) {
      t += dt; for (const k of ['aim', 'unc', 'ch']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'aim') {
        const n = Math.min(8, 1 + Math.floor((t * 1.6) % 13)); el.querySelectorAll('.sh').forEach((c, i) => { c.setAttribute('cx', 200 + s.o * 0.55 + R[i][0] * s.w * 0.36); c.setAttribute('cy', 132 - s.o * 0.3 + R[i][1] * s.w * 0.36); c.style.opacity = i < n ? 1 : 0; }); const a = s.o < 25, b = s.w < 45;
        text(el, { '.ob': a ? 'قليل' : 'كبير', '.wb': b ? 'قليل' : 'كبير', '.m1': a && b ? 'جهاز يعتمد عليه' : b ? 'يكرر الخطأ نفسه بثقة' : a ? 'صحيح في المتوسط، وكل قراءة وحدها لا تكفي' : 'لا يعتمد عليه', '.m2': b && !a ? 'هذا أخطر الأنواع: يبدو ثابتًا فتصدقه' : 'التشتت يخفف بأخذ متوسط عدة قراءات', '.m3': 'والانحراف لا يكشفه إلا المعايرة' });
      } else if (s.m === 'unc') {
        const d = 230 * s.p / 100 + 0.2, x = d * 26; $('.bn', el).setAttribute('x', 320 - x); $('.bn', el).setAttribute('width', 2 * x);
        text(el, { '.un': `±${d.toFixed(1)} V`, '.m1': `القيمة بين ${(230 - d).toFixed(1)} و${(230 + d).toFixed(1)} فولت`, '.m2': 'القراءة ليست نقطة، بل مجال داخله الصواب', '.m3': `كتب على الجهاز: ‎${s.p}% من القراءة + خانتان` });
      } else {
        CH.forEach((_, i) => { const g = $('.l' + i, el), on = i === s.c; g.firstChild.style.fill = on ? '#ffd24a' : i < s.c ? '#8fe0ae' : 'var(--sheet)'; g.lastChild.style.fill = on || i < s.c ? '#0e1a2e' : ''; });
        text(el, { '.m1': `${CH[s.c][0]}: ${s.c ? 'شك نحو ' : ''}${CH[s.c][1]}`, '.m2': 'كل حلقة تعاير بالتي فوقها، فيزيد الشك قليلًا', '.m3': 'لو انقطعت حلقة لم تعد القراءة مسندة. الأرقام للتوضيح' });
      }
    },
  };
}
