// عن الموسوعة: لمن هي، وكيف تُراجع، وكيف يُستشهد بها. الأرقام تُحسب من المحتوى نفسه.
import { EN, NAME, TAG } from '../brand.js';
import { loadModelList, loadNames, topics } from '../content.js';
import { MORE } from '../nav.js';
import { esc, make } from '../ui.js';
import { pageHead, split, subnav } from './parts.js';

export default async function () {
  const [n, m] = await Promise.all([loadNames(), loadModelList()]), base = new URL('./', location.href.split('#')[0]).href;
  const nums = [[topics.length, 'موضوعًا'], [n.terms.length, 'مصطلحًا'], [n.devices.length, 'جهازًا'], [n.parts.length, 'قطعة'], [m.items.length, 'مجسمًا'], [n.sources.length, 'مرجعًا']];
  const el = make(`<div>${pageHead({ path: [['#more', 'المزيد']], title: 'عن ' + NAME, desc: `${TAG}: مرجع عربي مجاني يشرح الكهرباء لكل الناس من الصفر.` })}${split(subnav('المزيد', MORE, 'about'), `
    <dl class="figs">${nums.map(([v, t]) => `<div><dt>${v}</dt><dd>${t}</dd></div>`).join('')}</dl><div class="prose">
    <h2>لمن هي؟</h2><p>لمن يريد أن يفهم جهازًا في بيته، وللطالب والمتدرب والفني والمعلم. لا نفترض أن القارئ يعرف شيئًا عن الكهرباء.</p>
    <h2>كيف نراجع المعلومات؟</h2><p>الأرقام والحدود الأساسية راجعناها على معايير وكتب مفتوحة وأدلة مصنّعين، وهي في <a href="#library-sources">صفحة المراجع</a> وفي آخر كل موضوع. نتائج الدوائر محسوبة من قوانينها. ولم يراجع المحتوى كله مهندس مختص بعد، فلا تعتمد عليه وحده في التنفيذ.</p>
    <h2>حدودها</h2><p>هي للتعلّم. الرسوم والمجسمات مبسّطة وأبعادها تقريبية. والمرجع عند التنفيذ هو اشتراطات بلدك ودليل المصنّع، ومختص مؤهل.</p>
    <h2>الملف التعريفي</h2><p><a href="img/kahrapedia.pdf" target="_blank" rel="noopener">ملف PDF من صفحة واحدة</a> يعرّف بالموسوعة ويصلح للمشاركة.</p>
    <h2>كيف تستشهد بها؟</h2><p>لكل موضوع رابط ثابت، ونسخة خفيفة تصلح للطباعة. مثال:</p><p class="keep" dir="auto">${NAME} (${EN}). «قانون أوم». <bdi dir="ltr">${esc(base)}r/ohms-law/</bdi></p>
    <p><a href="r/">فهرس النسخ الخفيفة</a></p>
    <h2>تابعنا</h2><div class="social" role="group" aria-label="حساباتنا"><a class="btn quiet" href="https://www.youtube.com/@KahrabidiaOfficial" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ff0033" d="M22 8.2a3 3 0 0 0-2-2.1C18.2 5.6 12 5.6 12 5.6s-6.2 0-8 .5a3 3 0 0 0-2 2.1 31 31 0 0 0 0 7.6 3 3 0 0 0 2 2.1c1.8.5 8 .5 8 .5s6.2 0 8-.5a3 3 0 0 0 2-2.1 31 31 0 0 0 0-7.6z"/><path fill="#fff" d="M10 15V9l5.200 3z"/></svg>يوتيوب</a><a class="btn quiet" href="https://t.me/Kahrabidia" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#27a7e7"/><path fill="#fff" d="m6 11.800 10.500-4.100c.500-.200 1 .100.800.900l-1.800 8.400c-.100.600-.500.700-1 .500l-2.700-2-1.300 1.300c-.200.200-.300.300-.600.300l.200-2.800 5.100-4.600c.200-.200 0-.3-.3-.1l-6.300 4-2.700-.900c-.600-.2-.6-.6.100-.9z"/></svg>تيليجرام</a></div>
    <h2>وجدت خطأ؟</h2><p>في آخر كل موضوع رابط «أبلغ عن خطأ»، أو أرسل من صفحة <a href="#contact">بلاغ أو اقتراح</a>، أو اكتب في <a href="https://github.com/khaledaseri1980-pixel/how-it-works/issues" target="_blank" rel="noopener">صفحة الملاحظات</a>. الصفحة عامة، فلا تكتب فيها بيانات شخصية.</p></div>`)}</div>`);
  return { el, title: 'عن ' + NAME };
}
