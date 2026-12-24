// المضخة الحرارية: صمام عاكس يبدل الاتجاه، والكهرباء تنقل الحرارة ولا تصنعها.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const C = { 10: 4, 0: 3, '-15': 2 };
export default function () {
  const s = { m: 'h', o: '10' }; let t = 0;
  const loop = 'M150 92H490V212H150z';
  const el = board('الصمام العاكس يبدل اتجاه الحرارة', `<rect x="60" y="40" width="180" height="224" rx="12" fill="#8fd0ff" fill-opacity=".22"/><rect x="400" y="40" width="180" height="224" rx="12" fill="#ffd24a" fill-opacity=".2"/>
    <path d="${loop}" fill="none" stroke="var(--draw)" stroke-width="12"/><path class="fl" d="${loop}" fill="none" stroke="#ffd24a" stroke-width="5" stroke-dasharray="10 16"/>
    <g data-part="out"><rect class="co" x="112" y="112" width="76" height="80" rx="8" stroke="var(--draw)" stroke-width="4"/><path d="M126 112v80M142 112v80M158 112v80M174 112v80" stroke="var(--draw)" stroke-width="3"/></g>
    <g data-part="in"><rect class="ci" x="452" y="112" width="76" height="80" rx="8" stroke="var(--draw)" stroke-width="4"/><path d="M466 112v80M482 112v80M498 112v80M514 112v80" stroke="var(--draw)" stroke-width="3"/></g>
    <g data-part="comp"><circle cx="352" cy="92" r="28" fill="#8d949c" stroke="var(--draw)" stroke-width="4"/><path class="sp" d="M352 74v36M334 92h36" stroke="#fff" stroke-width="5"/></g>
    <g data-part="valve"><rect x="262" y="72" width="44" height="40" rx="6" fill="#f57c14" stroke="var(--draw)" stroke-width="4"/><path class="va" d="M272 92h24m-9-9l9 9-9 9" fill="none" stroke="#fff" stroke-width="4"/></g>
    <g data-part="exp"><path d="M302 198l36 28v-28l-36 28z" fill="#c9a64a" stroke="var(--draw)" stroke-width="3"/></g>
    <text class="mid" x="150" y="68" text-anchor="middle">الخارج</text><text class="mid" x="490" y="68" text-anchor="middle">الداخل</text><text class="mid t1" x="150" y="248" text-anchor="middle"></text><text class="mid t2" x="490" y="248" text-anchor="middle"></text>
    <g data-part="cop" class="bars"><rect class="b1" y="288" x="100" height="26" fill="#f57c14"/><rect class="b2" y="288" height="26" fill="#2fa3e0"/></g>
    <text class="big m1" x="320" y="362" text-anchor="middle"></text><text class="mid m2" x="320" y="404" text-anchor="middle"></text>`);
  const cm = choice('الوضع', [['h', 'تدفئة'], ['c', 'تبريد'], ['d', 'إذابة الثلج']], s.m, v => { s.m = v; }), co = choice('حرارة الخارج شتاءً', [['10', '10°C'], ['0', '0°C'], ['-15', '−15°C']], s.o, v => { s.o = v; });
  return {
    el, controls: [cm, co], set(o) { Object.assign(s, o); s.o = String(s.o); cm.set(s.m); co.set(s.o); },
    frame(dt) {
      t += dt; const heat = s.m === 'h', k = heat ? C[s.o] : 3, w = 440 / 4;
      $('.fl', el).setAttribute('stroke-dashoffset', (t * (heat ? -50 : 50)).toFixed(1)); $('.sp', el).setAttribute('transform', `rotate(${(t * 240) % 360} 352 92)`); $('.va', el).setAttribute('transform', heat ? '' : 'rotate(180 284 92)');
      $('.ci', el).style.fill = heat ? '#ff8a5c' : '#7cc4f2'; $('.co', el).style.fill = heat ? '#7cc4f2' : '#ff8a5c';
      $('.b1', el).setAttribute('width', w); $('.b2', el).setAttribute('x', 100 + w); $('.b2', el).setAttribute('width', w * (k - 1)); $('.bars', el).style.display = s.m === 'd' ? 'none' : '';
      text(el, { '.t1': heat ? `${s.o.replace('-', '−')}°C` : s.m === 'c' ? 'حار' : 'ملف متجمد', '.t2': heat ? 'دافئ' : s.m === 'c' ? 'بارد' : 'ينتظر', '.m1': s.m === 'd' ? 'تنعكس دقائق لتذيب الثلج' : `1 كهرباء + ${k - 1} من ${heat ? 'هواء الخارج' : 'هواء الغرفة'}`, '.m2': s.m === 'd' ? 'ملف الخارج يصير ساخنًا، ثم تعود التدفئة' : heat ? k === 2 ? 'يدخل البيت ضعف الكهرباء المدفوعة' : `يدخل البيت ${k} أضعاف الكهرباء المدفوعة` : 'الدورة نفسها بالعكس: مكيف عادي' });
    },
  };
}
