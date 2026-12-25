// الرئيسية: سؤال واحد وأربعة أبواب تُفتح في مكانها. بقية العرض في «استكشف».
import { $, $$, esc, icon, make, reduced } from '../ui.js';
import { loadLibrary, loadModelList, loadNames, loadPath, topicMeta, topics } from '../content.js';
import { store } from '../store.js';
import { chips, glyph } from './glyph.js';
import { searchBox } from './parts.js';
import { nameOf, nextOf, stations } from '../step.js';
import { goalCards } from './path.js';
import { tour } from './tour.js';
import { scene } from './scene.js';

const DOORS = [
  ['device', 'أفهم جهازًا', 'أو أصلح مشكلة فيه', '<img src="img/3d/washer.webp" alt="">'],
  ['learn', 'أتعلم من الصفر', 'مسار من البداية إلى النهاية', '<img src="img/3d/bulb.webp" alt="">'],
  ['ref', 'أبحث عن معلومة', 'قانون، رمز، وحدة…', '<span class="law" dir="ltr">V = I × R</span>'],
  ['play', 'أجرّب وأفكك', 'مجسمات ودوائر حية', '<img src="img/apart.webp" alt="">'],
];
const row = ([ic, href, t, d]) => `<li><a href="${href}">${icon(ic)}<span><b>${esc(t)}</b><small>${esc(d)}</small></span>${icon('go')}</a></li>`;

const PANEL = {
  async device() {
    const { items } = await loadLibrary('devices'), cats = [...new Set(items.map(x => x.cat))].map(c => [c, items.flatMap((x, i) => x.cat === c ? [[x, i]] : [])]);
    const el = make(`<div><div class="gtop"><h2>أي جهاز؟</h2><a href="#library-devices">عرض الكل (${items.length})</a></div></div>`);
    el.append(make(`<ul class="ways">${[['fix', '#fix', 'جهازي فيه مشكلة', 'الأسباب بالترتيب، ومتى تطلب فنيًا'], ['house', '#house', 'كهرباء بيتك', 'تتبع التيار من الشارع إلى الجهاز']].map(row).join('')}</ul>`));
    el.append(chips('فئات الأجهزة', cats, 'ggrid', ([x, i]) => `<a href="#library-devices-${i}"><span class="gic">${glyph('devices', i)}</span><b>${esc(x.name)}</b></a>`, 'home'));
    return el;
  },
  learn: async () => { const { goals } = await loadPath(); return make(`<div><div class="gtop"><h2>ما هدفك من التعلّم؟</h2></div>${goalCards(goals)}</div>`); },
  ref: async () => make(`<div><div class="gtop"><h2>ما الذي تبحث عنه؟</h2></div><ul class="ways">${[
    ['laws', '#library-laws', 'قانون أو معادلة', `${await count('laws')} قانونًا، لكل واحد مثال محلول`], ['terms', '#library-terms', 'معنى مصطلح', `${await count('terms')} مصطلحًا بالعربية والإنجليزية`],
    ['symbols', '#library-symbols', 'رمز في مخطط', 'شكل الرمز وحرفه ووظيفته'], ['units', '#library-units', 'وحدة أو تحويل', `${await count('units')} وحدة ومحوّل يعرض طريقة الحساب`],
    ['parts', '#library-parts', 'قطعة إلكترونية', `${await count('parts')} قطعة: عملها وأرقامها وأعطالها`], ['components', '#topic-resistors', 'ألوان المقاومة', 'جدول الألوان وقارئ القيمة'],
    ['load', '#load', 'هل يتحمل؟', 'أجهزتك على مشترك أو خط'], ['bill', '#bill', 'فاتورة بيتك', 'أي جهاز يستهلك أكثر'], ['compare', '#compare', 'الفرق بين جهازين', 'مقارنة جنبًا إلى جنب'], ['calc', '#calc', 'حساب', 'أي متغير في أي قانون، ووحدة مع وحدة'], ['relations', '#relations', 'علاقة شيء بشيء', 'أيهما يزيد الآخر أو ينقصه'], ['plate', '#plate', 'ملصق خلف الجهاز', 'معنى كل رقم ورمز'], ['read', '#read', 'قراءة مخطط', 'خطوة بخطوة'], ['safety', '#safety', 'السلامة والإسعاف', 'عند الصعق وقبل أي عمل']].map(row).join('')}</ul></div>`),
  play: async () => make(`<div><div class="gtop"><h2>ماذا تجرّب؟</h2></div><ul class="ways">${[
    ['games', '#games', 'العب وتعلّم', 'ركّب المقبس والمفتاح بيدك'],
    ['3d', '#lab-3d', 'فكّك جهازًا', `${(await loadModelList()).items.length} مجسمًا ثلاثي الأبعاد حتى البراغي`], ['circuits', '#lab-builder', 'ابنِ دائرة', 'ضع القطع وصِلها وشاهد التيار'],
    ['basics', '#lab-experiments', 'جرّب دائرة جاهزة', 'غيّر قيمها مع خطوات وتفسير'], ['values', '#lab-values', 'غيّر رقمًا في قانون', 'وشاهد المنحنى يتحرك معه'],
    ['models', '#lab-models', 'شاهد جهازًا يعمل', 'مقاطع متحركة تتحكم فيها']].map(row).join('')}</ul></div>`),
};
const count = async id => (await loadNames())[id].length;
// ما يكثر السؤال عنه في هذا الشهر (نصف الأرض الشمالي)
const SEASON = m => m >= 4 && m <= 9 ? ['fix', '#fix-14', 'موسم الحر', 'المكيف: اجعله يبرد أكثر ويستهلك أقل'] : m >= 11 || m <= 2 ? ['fix', '#fix-13', 'موسم البرد', 'سخان الماء: أعطاله وكيف تستعمله بأمان'] : ['bill', '#bill', 'بين الموسمين', 'احسب فاتورة بيتك قبل أن ترتفع'];
let open = null;   // يبقى الباب مفتوحًا عند الرجوع إلى الرئيسية

/** المقترح التالي: محطة المسار المختار، وإلا أول موضوع لم يُفتح بعد آخر موضوع. */
function suggest(goals) {
  const g = goals.find(x => x.id === store.goal());
  if (g) { const h = nextOf(stations(g), store.isDone); if (h) return { href: h, t: nameOf(g.stages.flatMap(s => s.s).find(x => x[0] === h)), why: `المحطة التالية في «${g.t}»` }; }
  const at = topics.findIndex(t => t.id === store.last()), t = [...topics.slice(at + 1), ...topics.slice(0, at + 1)].find(x => !store.seen(x.id));
  return t && { href: '#topic-' + t.id, t: t.title, why: at < 0 ? 'أول موضوع في الترتيب' : 'لم تفتحه بعد' };
}
export default async function () {
  const last = topicMeta(store.last()), nx = last && suggest((await loadPath()).goals), sug = [nx && ['start', nx.href, nx.why, nx.t], SEASON(new Date().getMonth() + 1)].filter(Boolean);
  const el = make(`<div class="home2"><section class="ask"><div class="wrap">
    <div class="asktop"><h1>${last ? 'أهلًا بعودتك. ماذا تريد اليوم؟' : 'ماذا تريد أن تعرف؟'}</h1><div class="s"></div>
      <p class="try">جرّب: ${['الثلاجة', 'الفيوز', 'قانون أوم'].map(x => `<button type="button">${x}</button>`).join('')}</p></div>
    ${last ? `<a class="cont" href="#topic-${last.id}${store.at() ? '~' + store.at() : ''}">${icon('history')}<span><small>تابع من حيث توقفت</small><b>${esc(last.title)}</b></span>${icon('go')}</a>`
      : store.toured() ? '' : `<div class="cont first"><button type="button" class="go">${icon('start')}<span><b>أول مرة هنا؟</b><small>جولة من ثلاث بطاقات</small></span>${icon('go')}</button><button type="button" class="no" aria-label="إخفاء الجولة">${icon('x')}</button></div>`}
    <div class="doors">${DOORS.map(([k, t, d, pic]) => `<button type="button" id="door-${k}" data-k="${k}" aria-expanded="false" aria-controls="doorbody"><span class="art">${pic}</span><b>${t}</b><small>${d}</small></button>`).join('')}</div>
    <div id="doorbody" hidden></div>
    <div class="sug"><h2>مقترح لك</h2><div class="two2">${sug.map(([ic, h, s, b]) => `<a class="cont" href="${h}">${icon(ic)}<span><small>${esc(s)}</small><b>${esc(b)}</b></span>${icon('go')}</a>`).join('')}</div></div>
    <p class="allof"><a href="#path">لا تدري من أين تبدأ؟</a> أو <a href="#explore">تصفح كل المواضيع (${topics.length})</a></p>
  </div></section></div>`);
  $('.ask', el).before(scene());
  const box = searchBox(), body = $('#doorbody', el), doors = $$('.doors button', el);
  $('.s', el).append(box);
  $$('.try button', el).forEach(b => b.addEventListener('click', () => { const i = $('input', box); i.value = b.textContent; i.focus(); i.dispatchEvent(new Event('input', { bubbles: true })); }));
  $('.first .go', el)?.addEventListener('click', () => tour(k => { $('.first', el)?.remove(); if (k) show(k, true); }));
  $('.first .no', el)?.addEventListener('click', () => { store.setToured(); $('.first', el).remove(); });
  async function show(k, user) {
    open = k; doors.forEach(b => b.setAttribute('aria-expanded', b.dataset.k === k)); body.hidden = !k;
    if (!k) return body.replaceChildren();
    const p = await PANEL[k](); if (open !== k) return; body.replaceChildren(p);
    if (user) body.scrollIntoView({ block: innerWidth < 760 ? 'start' : 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
  }
  doors.forEach(b => b.addEventListener('click', () => show(open === b.dataset.k ? null : b.dataset.k, true)));
  if (open) await show(open);
  return { el };
}
