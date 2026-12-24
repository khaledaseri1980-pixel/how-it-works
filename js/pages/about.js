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
    <h2>وجدت خطأ؟</h2><p>في آخر كل موضوع رابط «أبلغ عن خطأ»، أو اكتب في <a href="https://github.com/khaledaseri1980-pixel/how-it-works/issues" target="_blank" rel="noopener">صفحة الملاحظات</a>. الصفحة عامة، فلا تكتب فيها بيانات شخصية.</p></div>`)}</div>`);
  return { el, title: 'عن ' + NAME };
}
