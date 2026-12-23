// الشبكة الذكية: تسوية الذروة، والشفاء الذاتي، ودعم الجهد.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

const LOAD = [38, 34, 32, 31, 33, 40, 50, 56, 58, 60, 64, 70, 76, 80, 82, 84, 88, 95, 100, 98, 90, 76, 58, 44];
export default function () {
  const s = { m: 'peak', sh: 0, f: '0', a: '1', c: 0 }; let t = 0, ft = 0;
  const W = 540 / 24, H4 = [120, 240, 360, 480], el = board('كيف تتصرف الشبكة الذكية', `
    <g class="v-peak" data-part="peak"><path d="M50 30V236H600" fill="none" stroke="var(--draw)" stroke-width="4"/>${LOAD.map((_, i) => `<rect class="b" x="${54 + i * W}" width="${W - 4}" rx="2"/>`).join('')}<path class="cap" stroke="var(--bad)" stroke-width="3" stroke-dasharray="9 7"/>${[0, 6, 12, 18].map(h => `<text class="mid" x="${54 + h * W + 8}" y="258" text-anchor="middle">${h}</text>`).join('')}</g>
    <g class="v-heal"><g data-part="sub">${[20, 560].map(x => `<rect x="${x}" y="96" width="60" height="70" rx="6" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><path d="M${x + 34} 104L${x + 20} 134H${x + 32}L${x + 26} 158L${x + 44} 126H${x + 32}z" fill="#ffd24a"/>`).join('')}</g><g class="seg" data-part="line">${[[80, 168], [192, 288], [312, 408], [432, 560]].map(([a, b]) => `<path class="wire" d="M${a} 130H${b}"/><g class="on-coil sg"><path class="wire dotflow ci" d="M${a} 130H${b}"/></g>`).join('')}</g><g data-part="sw">${[180, 300, 420].map(x => `<circle class="sc" cx="${x}" cy="130" r="13" stroke="var(--draw)" stroke-width="4"/>`).join('')}</g><g data-part="home">${H4.map(x => `<path d="M${x} 130V186" stroke="var(--draw)" stroke-width="3"/><path class="hm" d="M${x - 24} 208L${x} 184L${x + 24} 208V240H${x - 24}z" stroke="var(--draw)" stroke-width="4"/>`).join('')}</g><path class="bolt" d="M246 40L226 86H244L232 126L268 74H248L262 40z" fill="#e03a2f"/></g>
    <g class="v-volt" data-part="var"><path d="M70 210H600M70 40V210" stroke="var(--draw)" stroke-width="3"/><rect x="70" y="78" width="530" height="54" fill="#35c46a" opacity=".2"/><path class="vl" fill="none" stroke="var(--or)" stroke-width="6"/><g class="cp"><path d="M480 210V226M458 226H502M458 238H502M480 238V254" stroke="var(--blue)" stroke-width="6"/></g><text class="mid" x="585" y="72" text-anchor="end">المجال المقبول</text></g>
    <text class="big m1" x="320" y="310" text-anchor="middle"></text><text class="mid m2" x="320" y="350" text-anchor="middle"></text><text class="mid m3" x="320" y="386" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['peak', 'ذروة اليوم'], ['heal', 'الشفاء الذاتي'], ['volt', 'دعم الجهد']], s.m, v => { s.m = v; }), cs = slider('ما ينقل من الذروة إلى الليل', '%', 0, 25, 1, s.sh, v => { s.sh = +v; go('peak'); }), cf = choice('عطل في الخط', [['0', 'لا'], ['1', 'نعم']], s.f, v => { s.f = v; ft = 0; go('heal'); }), ca = choice('المفاتيح', [['1', 'آلية'], ['0', 'يدوية']], s.a, v => { s.a = v; ft = 0; go('heal'); }), cc = slider('قدرة غير فعالة من المكثفات', '%', 0, 100, 5, s.c, v => { s.c = +v; go('volt'); });
  return {
    el, controls: [cm, cs, cf, ca, cc],
    set(o) { Object.assign(s, o); ft = 0; cm.set(s.m); cs.set(s.sh); cf.set(s.f); ca.set(s.a); cc.set(s.c); },
    frame(dt) {
      t += dt; let bad = false; for (const k of ['peak', 'heal', 'volt']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'peak') {
        const top = 100 - s.sh, cut = LOAD.map(v => Math.min(v, top)); let ex = LOAD.reduce((a, v, i) => a + v - cut[i], 0); while (ex > 0.01) { const lo = Math.min(...cut); cut.forEach((v, i) => { if (v < lo + 0.5 && ex > 0) { const q = Math.min(0.5, ex); cut[i] += q; ex -= q; } }); }
        const pk = Math.max(...cut); el.querySelectorAll('.b').forEach((n, i) => { const h = cut[i] * 1.9; n.setAttribute('y', 234 - h); n.setAttribute('height', h); n.style.fill = cut[i] > 85 ? '#e8553d' : cut[i] > LOAD[i] + 0.1 ? '#35c46a' : 'var(--blue)'; }); $('.cap', el).setAttribute('d', `M50 ${234 - pk * 1.9}H600`);
        text(el, { '.m1': `الذروة ${Math.round(pk)}% مما كانت`, '.m2': s.sh ? 'الأخضر أعمال نقلت إلى الليل: شحن سيارة وغسيل' : 'محطات كاملة تبنى لساعات المساء القليلة', '.m3': 'مجموع الطاقة لم يتغير، تغير وقتها فقط. منحنى تعليمي' });
      } else if (s.m === 'heal') {
        const f = s.f === '1', auto = s.a === '1'; ft = f ? ft + dt : 0; const st = !f ? 0 : ft < 1.2 ? 1 : auto && ft > 2.6 ? 3 : 2; const on = [[1, 1, 1, 1], [0, 0, 0, 1], [1, 0, 0, 1], [1, 0, 1, 1]][st], sw = [[1, 1, 0], [1, 1, 0], [0, 0, 0], [0, 0, 1]][st]; bad = f && st < 3; $('.bolt', el).style.display = f ? '' : 'none';
        el.querySelectorAll('.sg').forEach((n, i) => { n.style.display = on[i] ? '' : 'none'; }); el.querySelectorAll('.hm').forEach((n, i) => { n.style.fill = on[i] ? '#ffd24a' : '#3a414b'; }); el.querySelectorAll('.sc').forEach((n, i) => { n.style.fill = sw[i] ? '#35c46a' : 'var(--sheet)'; });
        text(el, { '.m1': !f ? 'مغذيان ومفتاح ربط مفتوح' : st === 1 ? 'وقع العطل' : st === 2 ? (auto ? 'تعزل المفاتيح القطعة المعطلة' : 'ينتظر الباقون سيارة الصيانة') : 'عاد كل بيت عدا القطعة المعطلة', '.m2': !f ? 'الأخضر مغلق يمرر، والفارغ مفتوح' : st === 3 ? 'أغلق مفتاح الربط فجاءت الكهرباء من الجهة الأخرى' : 'تحدد الحساسات موضع العطل', '.m3': auto ? 'ثوانٍ إلى دقائق في الواقع' : 'قد تأخذ ساعات' });
      } else {
        const n = 18 - s.c * 0.15, y = v => 105 + (100 - v) * 5.4; let d = ''; for (let i = 0; i <= 10; i++) { const x = i / 10, v = 101 - n * x * (1.4 - 0.4 * x) * 0.9; d += `${i ? 'L' : 'M'}${70 + x * 530} ${y(v).toFixed(1)}`; } $('.vl', el).setAttribute('d', d); const e = 101 - n * 0.9; bad = e < 95; $('.cp', el).style.opacity = 0.25 + s.c / 134;
        text(el, { '.m1': `الجهد في آخر الخط ${e.toFixed(0)}%`, '.m2': bad ? 'منخفض: محركات تسخن وأجهزة تفصل' : 'ضمن المقبول', '.m3': 'المكثف خطوات، وSTATCOM إلكتروني يضبط في لحظة' });
      }
      $('.m1', el).style.fill = bad ? 'var(--bad)' : '';
    },
  };
}
