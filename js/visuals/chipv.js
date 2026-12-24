// كيف تصنع الشريحة؟ خطوات الطبقة، والتشويب، وكم شريحة تنجو من الرقاقة.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

const K = [['رقاقة سيليكون مصقولة', 'قرص بلوري أنقى من أي شيء حولك'], ['طبقة أكسيد عازلة', 'تنمو في فرن بخار ساخن'], ['طلاء حساس للضوء', 'يدور القرص فيتوزع الطلاء رقيقًا'], ['ضوء من خلال قناع', 'المكان المضاء تتغير كيمياؤه'], ['غسل المكان المضاء', 'فظهرت نافذة'], ['حفر الأكسيد', 'الطلاء الباقي يحمي ما تحته'], ['قذف ذرات غريبة', 'فتصير المنطقة من نوع n'], ['معدن يوصل', 'ثم تعاد الحكاية عشرات المرات فوقها']];
export default function () {
  const s = { m: 'lay', k: 3, d: 0, y: 15, z: 26 }; let t = 0, key = '';
  const el = board('من الرمل إلى المعالج', `
    <g class="v-lay"><rect data-part="si" x="120" y="180" width="400" height="60" fill="#8fa0c4" stroke="var(--draw)" stroke-width="4"/><path class="dn" data-part="dope" d="M262 180H378Q374 214 340 214H300Q266 214 262 180Z" fill="#ff9a5a" stroke="var(--draw)" stroke-width="3"/><g data-part="ox" class="ox"><rect x="120" y="156" width="150" height="24" fill="#8fd0ff" stroke="var(--draw)" stroke-width="3"/><rect class="oxm" x="270" y="156" width="100" height="24" fill="#8fd0ff" stroke="var(--draw)" stroke-width="3"/><rect x="370" y="156" width="150" height="24" fill="#8fd0ff" stroke="var(--draw)" stroke-width="3"/></g><g class="rs"><rect x="120" y="130" width="150" height="26" fill="#e26fb0" stroke="var(--draw)" stroke-width="3"/><rect class="rsm" x="270" y="130" width="100" height="26" stroke="var(--draw)" stroke-width="3"/><rect x="370" y="130" width="150" height="26" fill="#e26fb0" stroke="var(--draw)" stroke-width="3"/></g><g class="ms" data-part="mask"><rect x="120" y="76" width="150" height="14" fill="#0e1a2e" stroke="var(--draw)" stroke-width="2"/><rect x="370" y="76" width="150" height="14" fill="#0e1a2e" stroke="var(--draw)" stroke-width="2"/></g><path class="lt" d="M285 30V128M320 30V128M355 30V128" stroke="#b05cff" stroke-width="7" stroke-dasharray="14 9"/><g class="io">${[...Array(9)].map((_, i) => `<circle cx="${284 + (i % 3) * 36}" r="6" fill="#ff5a1f"/>`).join('')}</g><path class="mt" data-part="metal" d="M250 156V140H390V156H370V180H270V156Z" fill="#e6b24a" stroke="var(--draw)" stroke-width="3"/></g>
    <g class="v-dop" data-part="dope">${[...Array(24)].map((_, i) => { const x = 110 + (i % 8) * 60, y = 60 + Math.floor(i / 8) * 70; return `<path d="M${x + 15} ${y}H${x + 45}" stroke="var(--draw)" stroke-width="3"/><circle class="at a${i}" cx="${x}" cy="${y}" r="17" stroke="var(--draw)" stroke-width="3"/><text class="an n${i}" x="${x}" y="${y + 6}" text-anchor="middle" style="fill:#0e1a2e;font-size:16px;font-weight:800"></text>`; }).join('')}<g class="fe">${[...Array(4)].map(() => '<circle r="8" stroke-width="3"/>').join('')}</g></g>
    <g class="v-yl"><circle data-part="wafer" cx="200" cy="134" r="104" fill="#b9c4e0" stroke="var(--draw)" stroke-width="5"/><g class="dies"></g><text class="big y1" x="470" y="90" text-anchor="middle"></text><text class="big y2" x="470" y="140" text-anchor="middle"></text><text class="big y3" x="470" y="190" text-anchor="middle"></text></g>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['lay', 'بناء طبقة'], ['dop', 'التشويب'], ['yl', 'الناجي من القرص']], s.m, v => { s.m = v; }), ck = slider('الخطوة', '', 1, 8, 1, s.k + 1, v => { s.k = v - 1; go('lay'); }), cd = choice('الذرة الغريبة', [['0', 'لا شيء'], ['n', 'فوسفور'], ['p', 'بورون']], String(s.d), v => { s.d = v; go('dop'); }), cz = slider('ضلع الشريحة', 'mm', 14, 50, 2, s.z, v => { s.z = +v; go('yl'); }), cy = slider('ذرات الغبار', '', 0, 80, 5, s.y, v => { s.y = +v; go('yl'); });
  const vis = (q, v) => { $(q, el).style.display = v ? '' : 'none'; };
  return {
    el, controls: [cm, ck, cd, cz, cy],
    set(o) { Object.assign(s, o); cm.set(s.m); ck.set(s.k + 1); cd.set(String(s.d)); cz.set(s.z); cy.set(s.y); },
    frame(dt) {
      t += dt; for (const k of ['lay', 'dop', 'yl']) vis('.v-' + k, s.m === k);
      if (s.m === 'lay') {
        const k = s.k; vis('.ox', k >= 1); vis('.oxm', k < 5); vis('.rs', k >= 2 && k < 7); vis('.rsm', k < 4); $('.rsm', el).style.fill = k === 3 ? '#c9a6ff' : '#e26fb0'; vis('.ms', k === 3); vis('.lt', k === 3); $('.lt', el).style.strokeDashoffset = -t * 60; vis('.io', k === 6); vis('.dn', k >= 6); vis('.mt', k === 7); el.querySelectorAll('.io circle').forEach((c, i) => c.setAttribute('cy', 40 + ((t * 0.9 + i / 9) % 1) * 145));
        text(el, { '.m1': `${k + 1}. ${K[k][0]}`, '.m2': K[k][1], '.m3': 'مقطع مكبر جدًا: عرضه الحقيقي أصغر من شعرة بآلاف المرات' });
      } else if (s.m === 'dop') {
        const d = String(s.d), at = d === '0' ? [] : [10, 13]; for (let i = 0; i < 24; i++) { const f = at.includes(i); $('.a' + i, el).style.fill = !f ? '#b9c4e0' : d === 'n' ? '#ffb020' : '#7ed7a0'; $('.n' + i, el).textContent = !f ? 'Si' : d === 'n' ? 'P' : 'B'; }
        el.querySelectorAll('.fe circle').forEach((c, i) => { c.style.display = i < at.length ? '' : 'none'; const p = (t * 0.12 + i * 0.5) % 1, x = d === 'n' ? 90 + p * 460 : 550 - p * 460; c.setAttribute('cx', x); c.setAttribute('cy', 95 + i * 70 + 5 * Math.sin(t * 4 + i)); c.style.fill = d === 'n' ? '#1f5fd0' : '#fff'; c.style.stroke = d === 'n' ? '#fff' : '#e03a2f'; });
        text(el, d === '0' ? { '.m1': 'سيليكون نقي: لا يكاد يوصل', '.m2': 'كل ذرة تمسك جيرانها بأربع أيد، ولا يد فارغة', '.m3': 'رسم مبسط' } : d === 'n' ? { '.m1': 'نوع n: إلكترون زائد يتجول', '.m2': 'للفوسفور خمس أيد: أربع تمسك والخامسة حرة', '.m3': 'ذرة من كل مليون قد تكفي' } : { '.m1': 'نوع p: مكان فارغ ينتقل', '.m2': 'للبورون ثلاث أيد فقط، فتبقى فجوة يملؤها جار', '.m3': 'فتبدو الفجوة كأنها شحنة موجبة تمشي' });
      } else {
        const id = s.z + '|' + s.y; if (key !== id) {
          key = id; const g = s.z * 0.693, D = [], P = [...Array(s.y)].map((_, i) => { const r = 100 * Math.sqrt(((i * 0.618034) % 1)), a = i * 2.39996 * 3.1; return [200 + r * Math.cos(a), 134 + r * Math.sin(a)]; }); let ok = 0; const n = Math.ceil(104 / g);
          for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) { const x = 200 + i * g, y = 134 + j * g; if ([[0, 0], [g, 0], [0, g], [g, g]].some(([a, b]) => Math.hypot(x + a - 200, y + b - 134) > 101)) continue; const b = P.some(([a, c]) => a > x && a < x + g && c > y && c < y + g); if (!b) ok++; D.push(`<rect x="${x}" y="${y}" width="${g - 1}" height="${g - 1}" fill="${b ? '#ff8a7a' : '#8fe0ae'}" stroke="#0e1a2e" stroke-width="1"/>`); }
          $('.dies', el).innerHTML = D.join('') + P.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.6" fill="#0e1a2e"/>`).join(''); const pc = D.length ? Math.round(ok / D.length * 100) : 0;
          text(el, { '.y1': `الشرائح: ${D.length}`, '.y2': `السليم: ${ok}`, '.y3': `${pc}%`, '.m1': pc > 85 ? 'أكثر القرص سليم' : pc > 50 ? 'خسارة ملحوظة' : 'أكثر القرص تالف', '.m2': 'ذرة غبار واحدة تفسد الشريحة التي تحتها', '.m3': 'لذلك الشريحة الكبيرة أغلى بكثير من ضعف الصغيرة' });
        }
      }
      if (s.m !== 'yl') key = '';
    },
  };
}
