// البوابات الست وجدول الحقيقة. المدخلان A وB، والخرج يضيء اللمبة.
import { $, choice } from '../ui.js';
import { board, lamp, put, text } from './kit.js';

const F = { AND: (a, b) => a && b, OR: (a, b) => a || b, NOT: a => !a, NAND: (a, b) => !(a && b), NOR: (a, b) => !(a || b), XOR: (a, b) => a !== b };
const SAY = { AND: 'يضيء إذا كان الاثنان معًا 1', OR: 'يضيء إذا كان أحدهما 1 أو كلاهما', NOT: 'يعكس A، ولا يحتاج B', NAND: 'ينطفئ فقط إذا كان الاثنان 1', NOR: 'يضيء فقط إذا كان الاثنان 0', XOR: 'يضيء إذا اختلف الاثنان' };
const SH = { AND: 'M220 60V180H290A60 60 0 0 0 290 60z', OR: 'M210 60Q246 120 210 180Q310 180 352 120Q310 60 210 60z', NOT: 'M220 60V180L340 120z' };
export default function () {
  const s = { g: 'AND', a: false, b: false };
  const row = [[0, 0], [0, 1], [1, 0], [1, 1]];
  const el = board('بوابة منطقية بمدخلين ولمبة على خرجها، وجدول الحقيقة', `
    <g data-part="a"><path class="wire wa" d="M96 90H222"/><rect class="gap" x="36" y="66" width="60" height="48" rx="8"/><text class="big ta" x="66" y="99" text-anchor="middle"></text><text class="mid" x="22" y="98" text-anchor="middle">A</text></g>
    <g data-part="b" class="bb"><path class="wire wb" d="M96 150H222"/><rect class="gap" x="36" y="126" width="60" height="48" rx="8"/><text class="big tb" x="66" y="159" text-anchor="middle"></text><text class="mid" x="22" y="158" text-anchor="middle">B</text></g>
    <g data-part="gate"><path class="xo" d="M196 60Q232 120 196 180" stroke="var(--draw)" stroke-width="4"/><path class="sh" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><circle class="bu" cx="362" cy="120" r="10" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><text class="mid gn" x="276" y="127" text-anchor="middle"></text></g>
    <g data-part="output"><path class="wire wq" d="M372 120H470"/>${lamp(510, 120, '', 38)}<text class="big q" x="580" y="130" text-anchor="middle"></text></g>
    <g data-part="table"><rect class="hl2" x="150" width="340" height="38" fill="var(--or)" opacity=".3"/><path class="ax" stroke="var(--draw)" stroke-width="2" d="M150 262H490M376 230V420"/><text class="mid" x="200" y="254" text-anchor="middle">A</text><text class="mid" x="310" y="254" text-anchor="middle">B</text><text class="mid" x="433" y="254" text-anchor="middle">الخرج</text>${row.map(([a, b], i) => `<text x="200" y="${288 + i * 38}" text-anchor="middle">${a}</text><text class="r${i}b" x="310" y="${288 + i * 38}" text-anchor="middle">${b}</text><text class="r${i}" x="433" y="${288 + i * 38}" text-anchor="middle" style="font-weight:700"></text>`).join('')}</g>
    <text class="mid m1" x="320" y="214" text-anchor="middle"></text>`);
  const cg = choice('البوابة', Object.keys(F).map(k => [k, k]), s.g, v => { s.g = v; }), ca = choice('المدخل A', [[false, '0'], [true, '1']], s.a, v => { s.a = v === 'true'; }), cb = choice('المدخل B', [[false, '0'], [true, '1']], s.b, v => { s.b = v === 'true'; });
  return {
    el, controls: [cg, ca, cb],
    set(o) { Object.assign(s, o); cg.set(s.g); ca.set(s.a); cb.set(s.b); },
    frame() {
      const g = s.g, one = g === 'NOT', q = !!F[g](s.a, s.b), base = one ? 'NOT' : /OR/.test(g) ? 'OR' : 'AND', col = v => (v ? 'var(--or)' : 'var(--draw)');
      put(el, '.sh', { d: SH[base] }); $('.xo', el).style.opacity = g === 'XOR' ? 1 : 0; $('.bu', el).style.opacity = one || g[0] === 'N' ? 1 : 0; $('.bb', el).style.opacity = one ? 0.12 : 1;
      $('.wa', el).style.stroke = col(s.a); $('.wb', el).style.stroke = col(s.b); $('.wq', el).style.stroke = col(q); $('.lp .glow', el).style.opacity = q ? 0.9 : 0;
      put(el, '.hl2', { y: 264 + (one ? (s.a ? 1 : 0) : s.a * 2 + s.b * 1) * 38 });
      const m = { '.ta': s.a ? '1' : '0', '.tb': s.b ? '1' : '0', '.q': q ? '1' : '0', '.gn': g, '.m1': SAY[g] };
      row.forEach(([a, b], i) => { m['.r' + i] = one && i > 1 ? '' : String(+!!(one ? F.NOT(i) : F[g](a, b))); }); text(el, m);
      [...el.querySelectorAll('[data-part=table] text[x="200"]')].slice(1).forEach((n, i) => { n.textContent = one ? (i < 2 ? i : '') : row[i][0]; }); row.forEach((_, i) => { $(`.r${i}b`, el).textContent = one ? '' : row[i][1]; });
    },
  };
}
