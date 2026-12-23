// خلية محطة فرعية: فاصل، قاطع، فاصل، محول. الترتيب الصحيح للفصل، وما يحدث لو عكسته.
import { $, choice } from '../ui.js';
import { board, lamp, put, text } from './kit.js';

const ST = { on: [1, 1, 0, 'تعمل', 'القاطع والفاصلان مغلقة، والتيار يمر'], cb: [0, 1, 0, 'أولًا: افتح القاطع', 'يطفئ القوس داخله ويقطع التيار'], ds: [0, 0, 0, 'ثانيًا: افتح الفاصلين', 'لا تيار فيهما، والفجوة تراها عينك'], es: [0, 0, 1, 'ثالثًا: تحقق ثم أرّض', 'أي جهد يعود خطأ يذهب إلى الأرض'], bad: [1, 0, 0, 'خطأ: فاصل تحت الحمل', 'لا يستطيع إطفاء القوس، فيمتد وينفجر'] };
export default function () {
  const s = { m: 'on' }; let t = 0; const a = [1, 1, 1, 0];
  const ds = (x, c) => `<g data-part="ds" class="${c}"><path d="M${x} 160V110M${x + 70} 160V110" stroke="var(--steel)" stroke-width="10"/><circle cx="${x}" cy="106" r="7" fill="var(--draw)"/><circle cx="${x + 70}" cy="106" r="7" fill="var(--draw)"/><path class="bl" stroke="var(--or)" stroke-width="7"/></g>`;
  const el = board('خلية محطة: فاصل وقاطع وفاصل ومحول', `
    <g data-part="line"><path d="M30 190L52 40L74 190M36 146H68M30 62H74" stroke="var(--steel)" stroke-width="4"/><path class="wire" d="M74 62H100V106H114"/><path class="wire dotflow q0" d="M74 62H100V106H114"/><text class="mid" x="86" y="218" text-anchor="middle">خط الجهد العالي</text></g>
    ${ds(114, 'd1')}<path class="wire" d="M184 106H224"/><path class="wire dotflow q1" d="M184 106H224"/>
    <g data-part="cb"><rect x="224" y="66" width="80" height="94" rx="10" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><path d="M224 106H246M282 106H304" stroke="var(--draw)" stroke-width="6"/><path class="cbl" stroke="var(--or)" stroke-width="8"/><text class="mid" x="264" y="190" text-anchor="middle">القاطع</text></g>
    <path class="wire" d="M304 106H344"/><path class="wire dotflow q1" d="M304 106H344"/>${ds(344, 'd2')}<text class="mid" x="149" y="190" text-anchor="middle">فاصل</text><text class="mid" x="379" y="190" text-anchor="middle">فاصل</text>
    <path class="wire" d="M414 106H452"/><path class="wire dotflow q1" d="M414 106H452"/>
    <g data-part="earth"><path class="wire" d="M434 106V210"/><path class="es" stroke="var(--ok,#1f9d61)" stroke-width="7"/><path d="M434 246V262M414 262H454M421 270H447M428 278H440" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="434" y="306" text-anchor="middle">سكين التأريض</text></g>
    <g data-part="tr"><circle cx="478" cy="106" r="28" fill="none" stroke="var(--draw)" stroke-width="5"/><circle cx="512" cy="106" r="28" fill="none" stroke="var(--draw)" stroke-width="5"/><text class="mid" x="496" y="62" text-anchor="middle">المحول</text></g>
    <g data-part="town"><path class="wire" d="M540 106H584V214"/><path class="wire dotflow q1" d="M540 106H584V214"/>${lamp(584, 240, 'l1', 22)}<text class="mid" x="584" y="308" text-anchor="middle">الحي</text></g>
    <path class="arc" stroke="var(--bad)" stroke-width="6"/>
    <text class="big m1" x="210" y="354" text-anchor="middle"></text><text class="mid m2" x="320" y="402" text-anchor="middle"></text>`);
  const cm = choice('الخطوة', [['on', 'تعمل'], ['cb', '1. القاطع'], ['ds', '2. الفاصلان'], ['es', '3. التأريض'], ['bad', 'الترتيب الخطأ']], s.m, v => { s.m = v; });
  return {
    el, controls: [cm],
    set(o) { Object.assign(s, o); cm.set(s.m); },
    frame(dt) {
      t += dt; const [c, d, e, h, w] = ST[s.m], k = Math.min(1, dt * 5), bad = s.m === 'bad'; a[0] += (c - a[0]) * k; a[1] += (d - a[1]) * k; a[2] += ((bad ? 1 : d) - a[2]) * k; a[3] += (e - a[3]) * k;
      const bl = (x, q) => { const g = (1 - q) * 1.2; return `M${x} 106L${(x + 70 * Math.cos(g)).toFixed(1)} ${(106 - 70 * Math.sin(g)).toFixed(1)}`; };
      put(el, '.d1 .bl', { d: bl(114, a[1]) }); put(el, '.d2 .bl', { d: bl(344, a[2]) }); put(el, '.cbl', { d: `M246 106L282 ${(106 - 30 * (1 - a[0])).toFixed(1)}` }); put(el, '.es', { d: `M434 246L${(434 + 34 * (1 - a[3])).toFixed(1)} ${(212 + 6 * (1 - a[3])).toFixed(1)}` });
      const live = (c && d) || bad; el.style.setProperty('--pc', (-t * 40 % 20).toFixed(1)); $('.q0', el).style.opacity = live ? 1 : 0; el.querySelectorAll('.q1').forEach(x => { x.style.opacity = live ? 1 : 0; }); $('.l1 .glow', el).style.opacity = live ? (bad ? 0.4 + 0.3 * Math.sin(t * 40) : 0.9) : 0;
      const n = i => Math.sin(i * 7.3 + Math.floor(t * 20) * 3.1) * 14; put(el, '.arc', { d: bad ? `M139 41L${150 + n(1)} ${52 + n(2)}L${172 + n(3)} ${66 + n(4)}L${166 + n(5)} ${86 + n(6)}L184 104` : 'M0 0' });
      text(el, { '.m1': h, '.m2': w }); put(el, '.m1', { x: 320 }); $('.m1', el).style.fill = bad ? 'var(--bad)' : '';
    },
  };
}
