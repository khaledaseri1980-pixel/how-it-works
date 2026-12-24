// دروس الانقطاعات: أربع حلقات تسقط بالترتيب، والدرس يمسك حلقة فتقف السلسلة.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const E = {
  a: ['أمريكا وكندا 2003', [['شجرة', 'تلمس خطًا'], ['الإنذار', 'صامت'], ['خطوط', 'تثقل وتفصل'], ['ظلام', 'واسع']], 0, 'قلّم الأشجار، واجعل للإنذار إنذارًا.'],
  b: ['الهند 2012', [['خط ربط', 'في صيانة'], ['ولايات', 'تسحب زيادة'], ['المرحل', 'يفصل الباقي'], ['الشبكة', 'تنشطر']], 1, 'احترم حد السحب، ولا تضعف الربط وقت الذروة.'],
  c: ['تكساس 2021', [['برد', 'شديد'], ['محطات وغاز', 'تتجمد'], ['التوليد', 'لا يكفي'], ['قطع متعمد', 'أيامًا']], 1, 'جهّز المحطات والغاز للبرد قبل الشتاء.'],
  d: ['إسبانيا والبرتغال 2025', [['الجهد', 'يرتفع'], ['لا أحد', 'يخفضه'], ['محطات', 'تفصل نفسها'], ['ظلام', 'كامل']], 1, 'كل محطة تشارك في ضبط الجهد، لا في الواط فقط.'],
};
const X = [535, 390, 245, 100];
export default function () {
  const s = { e: 'a', f: '0' }; let t = 0;
  const el = board('لا يسقط البلد من عطل واحد، بل من سلسلة', `<path d="M30 214H610" stroke="var(--draw)" stroke-width="5"/>
    ${X.map((x, i) => `${['<g data-part="d0">', '<g data-part="d1">', '<g data-part="d2">', '<g data-part="d3">'][i]}<g class="d${i}"><rect class="r${i}" x="${x - 66}" y="96" width="132" height="116" rx="10" stroke="var(--draw)" stroke-width="4"/><text class="mid a${i}" x="${x}" y="146" text-anchor="middle" style="fill:#0e1a2e"></text><text class="mid b${i}" x="${x}" y="180" text-anchor="middle" style="fill:#0e1a2e"></text></g></g>`).join('')}
    <g class="stp" data-part="stop"><path class="sp" stroke="#2fbf6b" stroke-width="12" stroke-linecap="round" d="M0 84V222"/><text class="mid" x="0" y="66" text-anchor="middle">الدرس</text></g>
    <text class="mid nm" x="320" y="34" text-anchor="middle"></text><text class="big m1" x="320" y="292" text-anchor="middle"></text><text class="mid m2" x="320" y="338" text-anchor="middle"></text>`);
  const ce = choice('الانقطاع', [['a', '2003'], ['b', '2012'], ['c', '2021'], ['d', '2025']], s.e, v => { s.e = v; t = 0; }), cf = choice('طُبّق الدرس؟', [['0', 'لا'], ['1', 'نعم']], s.f, v => { s.f = v; t = 0; });
  return {
    el, controls: [ce, cf], set(o) { Object.assign(s, o); s.f = String(s.f); ce.set(s.e); cf.set(s.f); t = 0; },
    frame(dt) {
      t = (t + dt) % 9; const [n, L, k, les] = E[s.e], fix = s.f === '1', o = { '.nm': n }, dn = Math.min(4, Math.floor(t / 1.1)), end = fix ? Math.min(dn, k + 1) : dn;
      L.forEach((q, i) => { const down = i < end; $('.r' + i, el).style.fill = down ? '#ff9a8f' : '#bfe8cd'; $('.d' + i, el).setAttribute('transform', `translate(0 ${down ? 10 : 0}) rotate(${down ? 5 : 0} ${X[i]} 212)`); o['.a' + i] = q[0]; o['.b' + i] = q[1]; });
      const g = $('.stp', el); g.style.display = fix ? '' : 'none'; g.setAttribute('transform', `translate(${(X[k] + X[k + 1]) / 2} 0)`); $('.m1', el).style.fill = end > 3 ? 'var(--bad)' : '';
      o['.m1'] = end > 3 ? 'انقطعت الكهرباء عن الملايين' : fix && end > k ? 'وقفت السلسلة هنا' : end ? 'كل حلقة تدفع التي بعدها' : 'الشبكة تعمل'; o['.m2'] = fix ? les : 'اختر «نعم» لترى أين تُقطع السلسلة'; text(el, o);
    },
  };
}
