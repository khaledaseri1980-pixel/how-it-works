// تيار يهرب إلى السطح: الأثر القشري، وأثر القرب، والرنين الحديدي.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

const F = [0, 60, 400, 5000, 100000, 1e7], N = ['مستمر', '60 Hz', '400 Hz', '5 kHz', '100 kHz', '10 MHz'];
export default function () {
  const s = { m: 'skin', f: 2, d: 15, v: 30 }; let t = 0, st = 0;
  const el = board('لماذا يترك التيار قلب السلك؟', `
    <defs><radialGradient id="skg"><stop class="g0" offset="0"/><stop class="g1" offset=".5"/><stop class="g2" offset=".8"/><stop class="g3" offset="1"/></radialGradient></defs>
    <g class="v-skin"><circle data-part="wire" cx="210" cy="132" r="100" fill="url(#skg)" stroke="var(--draw)" stroke-width="5"/><g class="ds">${[...Array(40)].map(() => '<circle r="5" fill="#1f5fd0" stroke="#fff" stroke-width="1.5"/>').join('')}</g><g data-part="depth"><text class="mid" x="470" y="80" text-anchor="middle">عمق التيار</text><text class="big dp" x="470" y="118" text-anchor="middle"></text><text class="mid" x="470" y="168" text-anchor="middle">سلك قطره 20 مم مقاومته</text><text class="big rr" x="470" y="206" text-anchor="middle"></text></g></g>
    <g class="v-prox" data-part="prox">${[0, 1].map(i => `<g class="pw w${i}"><circle cy="132" r="62" fill="#e8b48a" stroke="var(--draw)" stroke-width="5"/><path class="cr" fill="#e0532f"/></g>`).join('')}</g>
    <g class="v-fr"><g data-part="core"><rect x="60" y="50" width="150" height="170" rx="8" fill="var(--steel)" stroke="var(--draw)" stroke-width="5"/><rect x="98" y="88" width="74" height="94" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/>${[0, 1, 2, 3, 4].map(i => `<path d="M52 ${96 + i * 18}H106" stroke="#c9793f" stroke-width="9" stroke-linecap="round"/>`).join('')}</g><path d="M290 226V40M290 226H610" stroke="var(--draw)" stroke-width="4"/><g data-part="jump"><path d="M290 226L513 147M426 123L444 111L461 102L478 94L496 87L513 81L531 75L548 70L565 65L583 61L600 56" fill="none" stroke="var(--blue)" stroke-width="5"/><path d="M513 147V81M426 123V178" stroke="var(--or)" stroke-width="4" stroke-dasharray="7 6"/></g><circle class="op" r="11" fill="#e03a2f" stroke="var(--draw)" stroke-width="3"/><text class="mid" x="596" y="250" text-anchor="middle">المصدر</text><text class="mid" x="350" y="54" text-anchor="middle">جهد المحول</text></g>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['skin', 'الأثر القشري'], ['prox', 'أثر القرب'], ['fr', 'الرنين الحديدي']], s.m, v => { s.m = v; }), cf = slider('درجة التردد', '', 1, 6, 1, s.f + 1, v => { s.f = v - 1; go('skin'); }), cd = slider('المسافة بين السلكين', 'mm', 0, 100, 5, s.d, v => { s.d = +v; go('prox'); }), cv = slider('جهد المصدر', '%', 0, 100, 2, s.v, v => { s.v = +v; go('fr'); });
  return {
    el, controls: [cm, cf, cd, cv],
    set(o) { Object.assign(s, o); cm.set(s.m); cf.set(s.f + 1); cd.set(s.d); cv.set(s.v); },
    frame(dt) {
      t += dt; for (const k of ['skin', 'prox', 'fr']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none'; $('.m1', el).style.fill = '';
      if (s.m === 'skin') {
        const f = F[s.f], d = f ? 65.2 / Math.sqrt(f) : 1e9, R = 10, J = r => Math.exp(-(R - r) / d), A = [J(0), J(5), J(8), 1]; ['g0', 'g1', 'g2', 'g3'].forEach((c, i) => { $('.' + c, el).style.stopColor = `rgb(${Math.round(240 - 16 * A[i])},${Math.round(214 - 131 * A[i])},${Math.round(190 - 143 * A[i])})`; }); const k = Math.max(0.02, Math.min(1, d / R)), rac = d > 9 ? 1 : 100 / (100 - (10 - d) ** 2);
        el.querySelectorAll('.ds circle').forEach((n, i) => { const u = (i + 0.5) / 40, r0 = d > 9 ? Math.sqrt(u) : Math.sqrt((1 - k) ** 2 + u * (1 - (1 - k) ** 2)), an = i * 2.39996; n.setAttribute('cx', 210 + r0 * 92 * Math.cos(an)); n.setAttribute('cy', 132 + r0 * 92 * Math.sin(an)); });
        text(el, { '.dp': !f ? 'كله' : d >= 1 ? `${d.toFixed(1)} mm` : `${d.toFixed(2)} mm`, '.rr': rac < 1.02 ? 'كما هي' : `×${rac < 10 ? rac.toFixed(1) : Math.round(rac)}`, '.m1': `${N[s.f]}: ${d > 9 ? 'التيار في السلك كله' : 'التيار في القشرة'}`, '.m2': 'مجاله المتغير يعاكسه في القلب فيدفعه إلى الخارج', '.m3': 'لذلك القضبان الكبيرة مجوفة، وأسلاك الترددات العالية شعيرات' });
      } else if (s.m === 'prox') {
        const g = 62 + 8 + s.d * 0.9, k = 1 - s.d / 110; [-1, 1].forEach((q, i) => { const x = 320 + q * g, W = 62 * (1 - k * 0.75), w = $('.w' + i, el); $('circle', w).setAttribute('cx', x); const ix = x - q * 60, b = 60 - k * 12; $('.cr', w).setAttribute('d', `M${x} ${132 - b}A60 60 0 0 ${q > 0 ? 0 : 1} ${x} ${132 + b}Q${ix + q * (W * 1.6)} 132 ${x} ${132 - b}Z`); });
        text(el, { '.m1': s.d < 30 ? 'التياران المتعاكسان يتزاحمان على الجهة المتقابلة' : 'كلما تباعدا توزع التيار أحسن', '.m2': 'كل سلك يتأثر بمجال جاره، فيضيق طريق التيار', '.m3': 'فتزيد المقاومة ويسخن. وترتيب الكابلات يغير ذلك' });
      } else {
        if (s.v >= 72) st = 1; if (s.v < 44) st = 0; const u = s.v / 100, x = 290 + 310 * u, y = st ? 142 - 86 * Math.min(1, Math.max(0, (u - 0.4) / 0.6)) ** 0.55 : 226 - 60 * (u / 0.55), V = st ? 150 + Math.round(100 * u) : Math.round(s.v * 0.9); $('.op', el).setAttribute('cx', x); $('.op', el).setAttribute('cy', y + (st ? 3 * Math.sin(t * 30) : 0)); if (st) $('.m1', el).style.fill = 'var(--bad)';
        text(el, { '.m1': st ? `قفز الجهد إلى ${V}% والمحول يزأر` : `جهد المحول ${V}%: هادئ`, '.m2': 'حديد يتشبع مع مكثف كابل طويل: رنين يقفز فجأة', '.m3': 'اخفض المصدر ببطء: لا يعود إلا عند جهد أقل بكثير. أرقام توضيحية' });
      }
    },
  };
}
