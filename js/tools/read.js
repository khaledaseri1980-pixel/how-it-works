// كيف تقرأ مخططًا: ثلاثة مخططات متدرجة، خطوة بخطوة، وكل رمز فيها يُضغط فيشرح نفسه.
import { $, $$, esc, make, reduced, rich } from '../ui.js';
import { pageHead } from '../pages/parts.js';
import { symbol } from '../pages/glyph.js';
import { visual, visualPanel } from '../visuals/index.js';

const RESET = [{ S0: { pressed: true }, S1: { pressed: false }, F2: { trip: false } }, { S0: { pressed: false } }], RUN = [...RESET, { S1: { pressed: true } }, { S1: { pressed: false } }];
const PLANS = [
  ['led', 'أول مخطط', [
    { t: 'ابحث عن المصدر', d: 'ابدأ دائمًا من V1. الخط الطويل هو الموجب، ومنه يبدأ مسار التيار.', hl: 'V1', set: { S1: { on: false } } },
    { t: 'اتبع الخط بإصبعك', d: 'الخط سلك. طوله في الرسم لا يعني شيئًا. توقف عند أول رمز: S1 مفتاح، وهو مرسوم مفتوحًا.', hl: 'S1' },
    { t: 'اعرف عمل كل رمز', d: 'بعد المفتاح مقاومة R1 تحد التيار، ثم D1، والسهمان الخارجان يعنيان أنه يضيء.', hl: 'R1' },
    { t: 'هل يعود المسار؟', d: 'أغلقنا المفتاح فاكتملت الحلقة إلى سالب المصدر. إذا لم يكتمل المسار فلا تيار.', hl: 'D1', set: { S1: { on: true } } }],
  { V1: ['مصدر مستمر', 'طرفاه موجب وسالب.'], S1: ['مفتاح', 'خط مائل يعني مفتوحًا.'], R1: ['مقاومة', 'مستطيل. قيمتها مكتوبة بجانبها.'], D1: ['دايود ضوئي', 'المثلث يشير إلى اتجاه التيار، والخط يمنع عكسه.'] }],
  ['protection', 'فروع وحماية', [
    { t: 'الحماية أولًا', d: 'بعد المصدر مباشرة F1، فكل ما بعده محمي به.', hl: 'F1' },
    { t: 'النقطة تعني اتصالًا', d: 'عند النقطة الممتلئة يتفرع التيار. خطان يتقاطعان بلا نقطة لا يتصلان.', hl: 'S1' },
    { t: 'اقرأ كل فرع وحده', d: 'كل فرع مفتاح ولمبته. الفروع على التوازي، فإطفاء واحد لا يطفئ غيره.', hl: 'H2', set: { S1: { on: true }, S2: { on: true } } },
    { t: 'ابحث عن الطريق الخطر', d: 'S4 فرع بلا حمل. إغلاقه قصر، وعندها ينصهر F1.', hl: 'S4' }],
  { V1: ['المصدر', 'يغذي كل الفروع.'], F1: ['فيوز', 'مستطيل يمر فيه خط. يفتح عند التيار الزائد.'], S1: ['مفتاح الفرع الأول', 'يتحكم في H1 وحدها.'], H1: ['لمبة', 'دائرة فيها علامة ×.'], H2: ['لمبة الفرع الثاني', 'تعمل مستقلة.'], H3: ['لمبة الفرع الثالث', 'كل لمبة تضاف تزيد تيار F1.'], S4: ['مفتاح القصر', 'للتجربة فقط: فرع بلا مقاومة.'] }],
  ['start-stop', 'مخطط تحكم', [
    { t: 'اقرأه من الأعلى إلى الأسفل', d: 'مصدر التحكم V1، ثم الحمايات F1 وF2، ثم الضواغط، وفي الأسفل الملف.', hl: 'F1', set: RESET },
    { t: 'الرسم في حالة السكون', d: 'كل تماس مرسوم كأن لا أحد يضغط ولا ملف يعمل. S0 مغلق (NC) وS1 مفتوح (NO).', hl: 'S0' },
    { t: 'الحرف نفسه يعني الجهاز نفسه', d: 'K1 ملف، وK1.1 وK1.2 تماساه، وإن رُسمت متباعدة. حين يعمل الملف تتحرك كلها معًا.', hl: 'K1' },
    { t: 'اسأل: ما الذي يشغّل الملف؟', d: 'المسار يكتمل بضغط S1. ثم يغلق K1.1 فيبقى المسار مكتملًا بعد ترك الضاغط.', hl: 'K1.1', set: RUN },
    { t: 'واسأل: ما الذي يوقفه؟', d: 'أي شيء على التوالي مع الملف: S0 أو F2 أو F1.', hl: 'S0', set: [...RUN, { S0: { pressed: true } }] },
    { t: 'ثم اقرأ القدرة', d: 'K1.2 في مسار منفصل يغذي H1. دائرة صغيرة تتحكم في دائرة كبيرة.', hl: 'K1.2', set: RUN }],
  { V1: ['مصدر التحكم', 'جهده غالبًا منخفض مثل 24V.'], F1: ['فيوز', 'F للحماية.'], F2: ['تماس الحماية الحرارية', 'يفتح حين يسخن المحرك.'], S0: ['ضاغط إيقاف NC', 'مغلق حتى تضغطه. لو انقطع سلكه توقفت الآلة، وهذا هو المقصود.'], S1: ['ضاغط تشغيل NO', 'يغلق ما دمت تضغطه.'], 'K1.1': ['تماس الإمساك', 'على التوازي مع S1.'], K1: ['ملف الكونتاكتور', 'K للريليه والكونتاكتور.'], 'K1.2': ['تماس الحمل', 'يغذي H1.'], H1: ['لمبة', 'مكانها محرك في الواقع.'] }],
];
// شكل كل عنصر في المخطط
const PIC = { V: 'battery', R: 'resistor', D: 'led', H: 'lamp', F1: 'fuse', F2: 'overload', K1: 'coil', 'K1.1': 'contact-no', 'K1.2': 'contact-no' }, BTN = { S0: 'button-nc', S1: 'button-no' };
const pic = (id, k) => symbol((id === 'start-stop' && BTN[k]) || PIC[k] || PIC[k[0]] || 'switch');
const LET = [['F', 'حماية: فيوز أو قاطع'], ['K', 'ريليه، أو كونتاكتور في المخططات القديمة'], ['S', 'مفتاح أو ضاغط يدوي'], ['B', 'حساس'], ['M', 'محرك'], ['H أو P', 'لمبة بيان'], ['Q', 'مفتاح قدرة، ومنه الكونتاكتور حديثًا'], ['T', 'محول'], ['X', 'أطراف توصيل'], ['NO', 'مفتوح في السكون (13–14)'], ['NC', 'مغلق في السكون (11–12)'], ['A1 وA2', 'طرفا الملف']];

export default async function (at = '1') {
  const i = Math.min(PLANS.length, Math.max(1, +at || 1)) - 1, [id, , steps, parts] = PLANS[i], v = await visual('circuit:' + id);
  const el = make(`<div>${pageHead({ path: [['#tools', 'الأدوات']], title: 'كيف تقرأ مخططًا كهربائيًا', desc: 'المخطط يبين الاتصال لا المكان. ثلاثة مخططات من الأسهل إلى الأصعب.' })}<section><div class="wrap"><nav class="tabs3" aria-label="المخططات">${PLANS.map((p, k) => `<a href="#read-${k + 1}"${k === i ? ' aria-current="page"' : ''}>${k + 1}. ${p[1]}</a>`).join('')}</nav>
    <div class="readx"><div class="pv"></div><div><h2>رموز هذا المخطط</h2><p class="hint">اضغط رمزًا ليظهر مكانه ومعناه في المخطط.</p><div class="syms">${Object.entries(parts).map(([k, [n]]) => `<button type="button" data-k="${k}" aria-pressed="false">${pic(id, k)}<span><b dir="ltr">${k}</b>${esc(n)}</span></button>`).join('')}</div>
    <details class="more"><summary>معاني الأحرف والأرقام</summary><dl class="lets">${LET.map(([a, b]) => `<div><dt dir="auto">${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></details><p class="lk"><a href="#library-symbols">كل الرموز</a></p></div></div></div></section></div>`);
  const panel = visualPanel(v, steps), say = make('<p class="symsay" aria-live="polite"></p>'), bs = $$('.syms button', el), clear = () => { bs.forEach(b => b.setAttribute('aria-pressed', false)); say.textContent = ''; };
  $('.pv', el).append(panel); $('.sheet', panel).after(say);
  bs.forEach(b => b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') === 'true'; clear(); if (on) return v.highlight(null); b.setAttribute('aria-pressed', true); v.highlight(b.dataset.k); const [n, d] = parts[b.dataset.k]; say.innerHTML = `<b>${esc(n)}:</b> ${rich(d)}`; if (innerWidth < 1000) panel.scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' }); }));
  $('.steps', panel).addEventListener('click', clear);
  v.highlight(steps[0].hl);
  return { el, title: 'كيف تقرأ مخططًا كهربائيًا' };
}
