// أنظمة التأريض الأربعة، وجهد اللمس والخطوة، وقياس مقاومة الأرضي بوتدين.
import { $, choice, slider } from '../ui.js';
import { board, flow, put, text } from './kit.js';

const SYS = {
  tns: ['سلك أرضي مستقل من المحول', 575, 'M430 150H300V166H84V214', 'M84 60H430V150H300V166H84V60'],
  tncs: ['سلك واحد PEN ينقسم عند البيت', 575, 'M430 150H360V108', 'M84 60H430V150H360V108H84V60'],
  tt: ['وتد خاص بالبيت، والعودة في التراب', 3.8, 'M430 150H392V262', 'M84 60H430V150H392V252H84V60'],
  it: ['المصدر معزول عن الأرض', 0.05, 'M430 150H392V262', 'M84 60H430V150H392V252H84V60'],
};
const man = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="var(--draw)" stroke-width="6"><circle r="15" fill="var(--sheet)" stroke-width="4"/>`;
export default function () {
  const s = { m: 'sys', y: 'tns', f: 1, r: 1, d: 62 }; let t = 0;
  const el = board('أنظمة التأريض وجهد اللمس وقياس الأرضي', `
    <path d="M14 232H626" stroke="var(--draw)" stroke-width="3"/><path d="M14 232H626V290H14z" fill="#a9804f" opacity=".28"/>
    <g class="v-sys"><g data-part="src"><rect x="24" y="34" width="66" height="146" rx="8" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><path d="M50 60q18 8 0 16q18 8 0 16q18 8 0 16" stroke="var(--or)" stroke-width="4"/><path class="se" stroke="var(--draw)" stroke-width="5"/><g class="im"><rect x="70" y="186" width="28" height="22" fill="var(--sheet)" stroke="var(--bad)" stroke-width="3"/></g></g>
      <path class="wire" d="M84 60H214M262 60H430M84 108H430"/><text x="150" y="50">L</text><text x="150" y="98">N</text>
      <g data-part="brk"><path class="wire bk"/><circle cx="214" cy="60" r="5" fill="var(--draw)"/><circle cx="262" cy="60" r="5" fill="var(--draw)"/></g>
      <g data-part="pe"><path class="pe" stroke="#3a9b4b" stroke-width="6" stroke-dasharray="14 6"/></g>
      <path d="M340 206V26L450 6L596 26V206" stroke="var(--draw)" stroke-width="3" opacity=".5"/>
      <g data-part="dev"><rect class="bx" x="430" y="46" width="86" height="130" rx="8" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><circle cx="473" cy="120" r="28" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/><path class="sp" d="M424 52l8 14 12-4-6 12 9 8-14 1-3 14-6-13" fill="#ffd23f" stroke="var(--bad)" stroke-width="2"/></g>
      <g data-part="man">${man(566, 104)}<path d="M0 18V74M0 34L-46 24M0 34L14 66M0 74L-12 126M0 74L12 126"/></g></g>
      <path class="wire dotflow ci fl"/></g>
    <g class="v-step"><g data-part="tower"><path d="M150 232L190 20L230 232M164 160H216M174 104H206M150 62H230M150 62V80M230 62V80" stroke="var(--draw)" stroke-width="5"/><path d="M190 20V-4" stroke="var(--draw)" stroke-width="4"/><path class="bolt" d="M204 0L186 62L200 60L180 128" stroke="#ffb020" stroke-width="6"/></g>
      <g class="rings" stroke="var(--bad)" stroke-width="3">${[1, 2, 3, 4, 5].map(i => `<ellipse class="rg" cx="190" cy="240" rx="${i * 78}" ry="${i * 9}" opacity="${1.1 - i * 0.2}"/>`).join('')}</g>
      <g data-part="touch">${man(268, 118, 0.9)}<path d="M0 18V74M0 34L-42 20M0 34L14 66M0 74L-10 126M0 74L10 126"/></g><text class="mid" x="286" y="92" text-anchor="middle">لمس</text></g><g data-part="step">${man(420, 118, 0.9)}<path d="M0 18V74M0 34L-16 62M0 34L16 62M0 74L-34 126M0 74L34 126"/></g><text class="mid" x="420" y="92" text-anchor="middle">خطوة</text></g>
      <g>${man(566, 118, 0.9)}<path d="M0 18V74M0 34L-14 64M0 34L14 64M0 74L-3 126M0 74L4 126"/></g><text class="mid" x="566" y="92" text-anchor="middle">قدمان معًا</text></g></g>
    <g class="v-test"><g data-part="tester"><rect x="50" y="120" width="112" height="78" rx="10" fill="var(--or)" stroke="var(--draw)" stroke-width="4"/><rect class="lcd" x="62" y="132" width="88" height="34" rx="4"/><text class="rd" x="106" y="156" text-anchor="middle" style="fill:#10233f"></text></g><path d="M106 224V284" stroke="var(--draw)" stroke-width="8"/><path d="M106 198V224" stroke="#3a9b4b" stroke-width="5"/><text class="mid" x="86" y="262" text-anchor="middle">E</text><g data-part="c"><path d="M590 222V262" stroke="var(--draw)" stroke-width="6"/><path d="M150 198C260 214 480 214 590 222" stroke="var(--bad)" stroke-width="4"/><text class="mid" x="610" y="256" text-anchor="middle">C</text></g><g data-part="p"><path class="ps" stroke="var(--draw)" stroke-width="6"/><path class="pw" stroke="var(--blue)" stroke-width="4"/><text class="mid pl" y="282" text-anchor="middle">P</text></g><path d="M106 110H606" stroke="var(--draw)" stroke-width="2" opacity=".5"/><path class="cv" stroke="var(--or)" stroke-width="5"/><circle class="cp" r="8" fill="var(--draw)"/></g>
    <text class="big m1" x="320" y="330" text-anchor="middle"></text><text class="mid m2" x="320" y="368" text-anchor="middle"></text><text class="mid m3" x="320" y="402" text-anchor="middle"></text>`);
  const cm = choice('المشهد', [['sys', 'الأنظمة'], ['step', 'لمس وخطوة'], ['test', 'قياس الأرضي']], s.m, v => { s.m = v; }), go = m => { s.m = m; cm.set(m); };
  const cy = choice('النظام', [['tns', 'TN-S'], ['tncs', 'TN-C-S'], ['tt', 'TT'], ['it', 'IT']], s.y, v => { s.y = v; go('sys'); }), cf = choice('الجهاز', [[0, 'سليم'], [1, 'لمس الطور هيكله']], s.f, v => { s.f = +v; go('sys'); }), cr = choice('قاطع التسرب', [[1, 'موجود'], [0, 'غائب']], s.r, v => { s.r = +v; go('sys'); }), cd = slider('مكان الوتد P', '%', 5, 95, 1, s.d, v => { s.d = +v; go('test'); });
  const R = q => 18 * (1 - Math.exp(-q / 0.12)) / 0.99 + 26 * Math.max(0, (q - 0.74) / 0.26) ** 2.4;
  put(el, '.cv', { d: Array.from({ length: 61 }, (_, i) => { const q = 0.02 + i / 60 * 0.96; return `${i ? 'L' : 'M'}${(106 + q * 484).toFixed(1)} ${(108 - R(q) * 2.2).toFixed(1)}`; }).join('') });
  return {
    el, controls: [cm, cy, cf, cr, cd],
    set(o) { Object.assign(s, o); cm.set(s.m); cy.set(s.y); cf.set(s.f); cr.set(s.r); cd.set(s.d); },
    frame(dt) {
      t += dt; for (const k of ['sys', 'step', 'test']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'sys') {
        const [n, I, pe, fl] = SYS[s.y], it = s.y === 'it', tn = s.y[1] === 'n', trip = s.f && !it && (tn || s.r), bad = s.f && !it && !trip;
        put(el, '.pe', { d: pe }); put(el, '.se', { d: it ? 'M84 180V186M84 208V262M72 262H96' : 'M84 180V262M72 262H96' }); $('.im', el).style.display = it ? '' : 'none'; put(el, '.bk', { d: trip ? 'M214 60L256 34' : 'M214 60H262' }); $('.sp', el).style.opacity = s.f ? 1 : 0; put(el, '.fl', { d: s.f && !it ? fl : 'M84 60H430V108H84V60' }); $('.fl', el).style.stroke = s.f && !it ? 'var(--bad)' : ''; $('.bx', el).style.stroke = bad ? 'var(--bad)' : '';
        flow(el, t * (trip ? 0 : 55)); $('.fl', el).style.opacity = trip ? 0.35 : 1;
        text(el, { '.m1': !s.f ? n : it ? 'العطل الأول: إنذار ولا انقطاع' : trip ? (tn ? 'فصل القاطع فورًا' : 'فصل قاطع التسرب') : 'خطر: الهيكل مكهرب ولا أحد يفصل', '.m2': !s.f ? 'التيار يذهب في L ويعود في N' : it ? 'لا طريق عودة، فالتيار أجزاء من الأمبير' : `تيار العطل نحو ${I} A`, '.m3': !s.f ? 'اختر عطلًا لترى الفرق' : it ? 'أصلحه قبل أن يأتي عطل ثانٍ' : tn ? 'طريق العودة معدن كله، مقاومته أقل من أوم' : 'التراب مقاومته عشرات الأومات، فلا يشعر القاطع' }); $('.m1', el).style.fill = bad ? 'var(--bad)' : '';
      } else if (s.m === 'step') {
        $('.bolt', el).style.opacity = t % 1.6 < 0.5 ? 1 : 0.15; el.querySelectorAll('.rg').forEach((r, i) => { r.style.opacity = Math.max(0.15, 1.05 - Math.abs((t * 3) % 6 - i) * 0.35); }); $('.m1', el).style.fill = '';
        text(el, { '.m1': 'الأرض نفسها عليها جهد', '.m2': 'يهبط الجهد كلما ابتعدت، فبين قدميك فرق', '.m3': 'ابتعد بخطوات تلاصق فيها قدميك، ولا تلمس معدنًا' });
      } else {
        const q = s.d / 100, x = 106 + q * 484, r = R(q), ok = q > 0.42 && q < 0.74; put(el, '.ps', { d: `M${x} 222V258` }); put(el, '.pw', { d: `M130 198Q${(130 + x) / 2} 216 ${x} 222` }); put(el, '.pl', { x: x + 16 }); put(el, '.cp', { cx: x, cy: 108 - r * 2.2 }); $('.m1', el).style.fill = '';
        text(el, { '.rd': `${r.toFixed(1)} Ω`, '.m1': ok ? 'الجزء المستوي: هذه القراءة الصحيحة' : q <= 0.42 ? 'قريب جدًا من E: قراءة ناقصة' : 'قريب جدًا من C: قراءة زائدة', '.m2': 'الجهاز يمرر تيارًا بين E وC ويقيس الجهد عند P', '.m3': 'القاعدة: P عند 62 بالمئة من بُعد C' });
      }
    },
  };
}
