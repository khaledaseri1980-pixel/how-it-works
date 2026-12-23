// معالج صغير ينفذ أربعة أسطر: اجلب، افهم، نفذ. وتحته الذاكرات: خلية SRAM وDRAM وفلاش.
import { $, choice } from '../ui.js';
import { board, put, text } from './kit.js';

const PR = [['LOAD 5', 'ضع 5 في A', a => 5], ['ADD 3', 'أضف 3', a => a + 3], ['STORE', 'احفظ في RAM', a => a], ['JUMP 1', 'ارجع إلى السطر 1', a => a]], PH = ['اجلب', 'افهم', 'نفذ'];
export default function () {
  const s = { v: 'run', p: 'on' }; let t = 0, pc = 0, A = 0, ram = 0, ph = 0, k = 0, fl = 0;
  const el = board('معالج وذاكرة تعليمات وذاكرة عمل', `
    <g data-part="flash"><rect x="24" y="30" width="180" height="222" rx="8" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="114" y="22" text-anchor="middle">الفلاش: البرنامج</text>${PR.map((p, i) => `<g class="r${i}"><rect class="rb" x="34" y="${42 + i * 50}" width="160" height="42" rx="5"/><text class="mid" x="114" y="${70 + i * 50}" text-anchor="middle">${i}: ${p[0]}</text></g>`).join('')}</g>
    <g data-part="bus"><path class="wire" d="M204 140H262M432 140H484"/><path class="wire dotflow b1" d="M204 140H262"/><path class="wire dotflow b2" d="M432 140H484"/></g>
    <g data-part="cpu"><rect x="262" y="30" width="170" height="222" rx="8" fill="var(--draw)"/>${PH.map((p, i) => `<g class="h${i}"><rect class="hb" x="${272 + i * 52}" y="44" width="46" height="34" rx="5"/><text x="${295 + i * 52}" y="67" text-anchor="middle" style="fill:#fff">${p}</text></g>`).join('')}<text class="mid" x="347" y="112" text-anchor="middle" style="fill:var(--sheet)">السجل A</text><rect class="lcd" x="296" y="122" width="102" height="44" rx="5"/><text class="big av" x="347" y="153" text-anchor="middle" style="fill:#10233f"></text><text class="mid" x="347" y="202" text-anchor="middle" style="fill:var(--sheet)">عداد البرنامج</text><text class="big pv" x="347" y="236" text-anchor="middle" style="fill:var(--or)"></text></g>
    <g data-part="ram"><rect x="484" y="80" width="134" height="122" rx="8" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="551" y="68" text-anchor="middle">RAM: العمل</text><rect class="lcd" x="500" y="116" width="102" height="48" rx="5"/><text class="big rv" x="551" y="150" text-anchor="middle" style="fill:#10233f"></text></g>
    <text class="big m1" x="320" y="318" text-anchor="middle"></text><text class="mid m2" x="320" y="362" text-anchor="middle"></text><text class="mid m3" x="320" y="402" text-anchor="middle"></text>`);
  const cv = choice('السرعة', [['run', 'خطوة كل ثانية'], ['fast', 'أسرع'], ['stop', 'إيقاف مؤقت']], s.v, x => { s.v = x; }), cp = choice('الكهرباء', [['on', 'موصولة'], ['off', 'اقطعها']], s.p, x => { s.p = x; });
  return {
    el, controls: [cv, cp],
    set(o) { Object.assign(s, o); cv.set(s.v); cp.set(s.p); },
    frame(dt) {
      const on = s.p === 'on'; t += dt; if (!on) { pc = 0; A = 0; ram = 0; ph = 0; k = 0; } else if (s.v !== 'stop') { k += dt * (s.v === 'fast' ? 6 : 1); while (k > 1) { k -= 1; if (ph === 2) { if (pc === 2) ram = A; A = PR[pc][2](A); pc = pc === 3 ? 1 : pc + 1; if (A > 250) A = 0; ph = 0; } else ph++; } }
      el.style.setProperty('--pc', (-t * 50 % 20).toFixed(1)); $('.b1', el).style.opacity = on && ph === 0 ? 1 : 0; $('.b2', el).style.opacity = on && ph === 2 && pc === 2 ? 1 : 0;
      PR.forEach((_, i) => { $(`.r${i} .rb`, el).style.fill = on && i === pc ? 'color-mix(in srgb,var(--or) 45%,var(--sheet))' : 'color-mix(in srgb,var(--draw) 8%,var(--sheet))'; }); PH.forEach((_, i) => { $(`.h${i} .hb`, el).style.fill = on && i === ph ? '#d9730d' : '#4a5a73'; });
      text(el, { '.av': on ? A : '?', '.pv': on ? pc : '–', '.rv': on ? ram : '?', '.m1': !on ? 'انقطعت الكهرباء' : `${PH[ph]}: السطر ${pc}`, '.m2': !on ? 'RAM والسجلات نسيت كل شيء' : ph === 0 ? 'يقرأ التعليمة من الفلاش' : ph === 1 ? `معناها: ${PR[pc][1]}` : pc === 3 ? 'عاد إلى السطر 1 وأضف 3 من جديد' : 'تم، وعداد البرنامج يتقدم', '.m3': !on ? 'الفلاش بقي كما هو، وسيبدأ من الصفر' : '' });
    },
  };
}
