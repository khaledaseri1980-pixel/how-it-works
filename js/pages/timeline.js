// من اكتشف ماذا: خط زمني في خمس حقب. التواريخ مطابقة على المراجع في آخر الصفحة.
import { $, esc, make, rich } from '../ui.js';
import { pageHead, tabNav } from './parts.js';
import { LIVES } from './lives.js';
import { art } from './lives-art.js';
import { PEOPLE } from './lives-people.js';
import { MORE } from './lives-more.js';
const HEAD = ['من هو؟', 'المشكلة قبله', 'كيف وصل إليه؟', 'ماذا حدث بعده؟', 'تخيّلها'];

// [السنة، من، ماذا فعل، لماذا يهمك، رابط الدرس]
const ERA = {
  '': ['قبل البطارية', 'عرف الناس الشرارة والمغناطيس، ولم يستطيعوا إنتاج تيار مستمر.', [
    ['600 ق.م', 'طاليس', 'لاحظ أن الكهرمان المدلوك يجذب الأشياء الخفيفة.', 'هي الشرارة التي تلسعك من مقبض الباب شتاءً.', 'static'],
    ['1600', 'وليم جلبرت', 'فرّق بين جذب الكهرمان وجذب المغناطيس، ومن اسم الكهرمان اليوناني جاءت كلمة electricity.', 'أول من درسهما بالتجربة لا بالحكاية.', 'electromagnetism'],
    ['1729', 'ستيفن غراي', 'نقل الكهرباء عبر خيط طوله أكثر من 200 متر، ولاحظ أن مواد تنقلها ومواد تمنعها.', 'منها عرفنا الموصل والعازل: نحاس السلك وغلافه.', 'electrical-materials'],
    ['1745', 'فون كلايست وفان موشنبروك', 'خزّن كل منهما الشحنة في جرة زجاجية، وسُميت جرة لايدن.', 'هي جد المكثف الذي يشغل مروحتك.', 'capacitors'],
    ['1752', 'بنجامين فرانكلين', 'أثبت بتجربة الطائرة الورقية أن البرق كهرباء.', 'منها جاءت مانعة الصواعق. لا تقلد التجربة أبدًا، فهي قاتلة.', 'earthing'],
    ['1785', 'شارل كولوم', 'قاس بميزان خيط دقيق القوة بين كرتين مشحونتين، فوجدها تضعف مع مربع المسافة.', 'من اسمه وحدة الشحنة. ابتعد ضعف المسافة تصبح القوة ربعها.', 'electric-field'],
    ['1791', 'لويجي غالفاني', 'نشر أن ساق ضفدع ميت تنقبض إذا لمسها معدنان، وظن الكهرباء في الجسم نفسه.', 'اختلف معه فولتا وبحث عن السبب، فصنع البطارية.', 'bioelectricity']]],
  current: ['التيار والقوانين', 'في خمس وأربعين سنة جاءت البطارية والمغناطيس الكهربائي وأهم القوانين.', [
    ['1800', 'أليساندرو فولتا', 'رصّ أقراص معدنين بينهما قماش مبلل فصنع أول بطارية.', 'من اسمه جاءت وحدة الفولت.', 'batteries'],
    ['1820', 'هانس أورستد', 'رأى إبرة البوصلة تتحرك قرب سلك فيه تيار.', 'عرفنا أن التيار يصنع مغناطيسًا، ومنه المرحل والمحرك.', 'electromagnetism'],
    ['1820', 'أندريه أمبير', 'بعد خبر أورستد بأسابيع أثبت أن سلكين فيهما تيار يتجاذبان أو يتنافران.', 'من اسمه وحدة التيار، وعلى هذه القوة يدور كل محرك.', 'electromagnetism'],
    ['1821', 'توماس زيبك', 'سخّن نقطة التقاء معدنين مختلفين، فسرى تيار في الحلقة.', 'هو مقياس حرارة الأفران المسمى المزدوج الحراري.', 'thermoelectric'],
    ['1827', 'جورج أوم', 'ربط الجهد والتيار والمقاومة بعلاقة واحدة.', 'أكثر قانون تستعمله في هذا الموقع.', 'ohms-law'],
    ['1831', 'مايكل فاراداي', 'حرّك مغناطيسًا قرب ملف فظهر فيه تيار.', 'هكذا تعمل محطات الكهرباء والمحولات والشاحن اللاسلكي.', 'em-induction'],
    ['1832', 'جوزيف هنري', 'شرح الشرارة التي تظهر عند فصل سلك طويل، وهي الحث الذاتي. وقبلها صنع أقوى مغناطيس كهربائي في زمنه.', 'من اسمه وحدة الحث، ولهذا نضع دايودًا مع ملف المرحل.', 'inductors'],
    ['1834', 'هاينريش لنز', 'وجد أن التيار المولَّد بالحث يقاوم دائمًا الحركة التي صنعته.', 'لهذا يثقل المولد في يدك حين تشغّل به لمبة.', 'em-induction'],
    ['1841', 'جيمس جول', 'بيّن أن حرارة السلك تزيد مع مربع التيار: ضعف التيار أربعة أضعاف الحرارة.', 'من اسمه وحدة الطاقة، ولهذا يسخن الكابل الصغير بسرعة.', 'power-energy'],
    ['1845', 'غوستاف كيرشوف', 'وضع وهو طالب قاعدتين: ما يدخل العقدة يخرج منها، ومجموع الجهود في الحلقة صفر.', 'بهما تُحل أي دائرة متشعبة.', 'kirchhoff']]],
  work: ['من القانون إلى الآلة', 'عشرون سنة صارت فيها القوانين بطاريات ومولدات وحساسات.', [
    ['1859', 'غاستون بلانتيه', 'لف لوحي رصاص في حمض فصنع أول بطارية يعاد شحنها.', 'ما زالت بطارية سيارتك من العائلة نفسها.', 'batteries'],
    ['1865', 'جيمس كليرك ماكسويل', 'جمع الكهرباء والمغناطيس في معادلات واحدة، وخرج منها أن الضوء موجة كهرومغناطيسية.', 'توقع موجات الراديو قبل أن يراها أحد.', 'antennas-radar'],
    ['1866', 'فيرنر فون سيمنز', 'صنع مولدًا يغذي مغناطيسه بنفسه بدل المغناطيس الدائم الضعيف.', 'صار توليد كهرباء كثيرة ممكنًا.', 'generators'],
    ['1871', 'زينوب غرام', 'صنع مولدًا تياره أنعم وأول ما نجح تجاريًا، ثم عُرض عام 1873 وهو يدور محركًا.', 'المولد والمحرك آلة واحدة، والفرق من يدير من.', 'dc-motor'],
    ['1879', 'إدوين هول', 'مرر تيارًا في رقاقة ذهب بين مغناطيسين، فظهر جهد على جانبيها.', 'حساس هول يعد دورات العجلة والمحرك.', 'sensor-types'],
    ['1880', 'جاك وبيير كوري', 'ضغطا بلورات الكوارتز فظهرت عليها شحنة.', 'هي الشرارة في ولاعة الغاز، والنبض في ساعتك.', 'sensor-types']]],
  grid: ['الكهرباء تصل البيوت', 'من المختبر إلى الشارع في سنوات قليلة.', [
    ['1879', 'جوزيف سوان وتوماس إديسون', 'عرض سوان لمبته في إنجلترا أول العام، وقدّم إديسون طلب براءته في أمريكا آخره.', 'لم يخترعها رجل واحد، ثم صارا شريكين.', 'lighting'],
    ['1882', 'توماس إديسون', 'شغّل محطة بيرل ستريت في نيويورك بتيار مستمر.', 'كانت تخدم حيًا قريبًا فقط، لأن الجهد المنخفض يضيع في الأسلاك الطويلة.', 'power-grid'],
    ['1886', 'وليم ستانلي', 'أنار شارعًا في بلدة أمريكية بتيار متردد ومحولات ترفع الجهد وتخفضه.', 'الفكرة نفسها في محول حيّك اليوم.', 'transformers'],
    ['1888', 'هاينريش هيرتز', 'أرسل موجات الراديو واستقبلها في مختبره بين 1886 و1888.', 'أساس الراديو والواي فاي، ومن اسمه وحدة التردد.', 'wireless'],
    ['1888', 'نيكولا تسلا', 'قدّم محركًا يعمل بالتيار المتردد بلا فرش.', 'المحرك نفسه تقريبًا في مضخة بيتك ومصانع العالم.', 'induction-motor'],
    ['1891', 'دوليفو دوبروفولسكي وبراون وفون ميلر', 'نقلوا كهرباء ثلاثية الأطوار 175 كيلومترًا إلى فرانكفورت بجهد 15 كيلوفولت.', 'وصل نحو 75% من الطاقة، فاقتنع العالم بالنظام الذي نستعمله.', 'three-phase'],
    ['1892', 'تشارلز شتاينمتز', 'وضع قانونًا لفقد التباطؤ المغناطيسي، وبسّط حساب التيار المتردد بالأعداد المركبة.', 'صار المهندس يحسب محركه قبل أن يصنعه.', 'magnetic-materials']]],
  chip: ['العصر الحديث', 'صغر المفتاح حتى صارت المليارات منه في جيبك.', [
    ['1897', 'جوزيف جون طومسون', 'أثبت أن أشعة الأنبوب المفرغ جسيمات سالبة أصغر من الذرة: الإلكترونات.', 'عرفنا أخيرًا ما الذي يتحرك في السلك.', 'static'],
    ['1904', 'جون أمبروز فليمنغ', 'صنع صمامًا مفرغًا يمرر التيار في اتجاه واحد.', 'جد الدايود، وبه بدأ عصر الإلكترونيات.', 'diode'],
    ['1911', 'هايكه كامرلينغ أونس', 'برّد الزئبق إلى نحو 4 درجات فوق الصفر المطلق، فاختفت مقاومته فجأة.', 'هي الموصلية الفائقة، وعليها يعمل مغناطيس جهاز الرنين.', 'superconductors'],
    ['1947', 'باردين وبراتين وشوكلي', 'صنعوا الترانزستور في مختبرات بل.', 'مفتاح بلا أجزاء متحركة، وهو أساس كل جهاز إلكتروني.', 'transistor'],
    ['1958', 'جاك كيلبي', 'جمع عدة قطع على شريحة واحدة: الدائرة المتكاملة.', 'بدونها كان هاتفك سيملأ غرفة.', 'microcontroller'],
    ['1991', 'وايتنغهام وغودإناف ويوشينو', 'وصلت بطارية الليثيوم أيون إلى الأسواق بعد عملهم، ونالوا نوبل 2019.', 'هي التي في هاتفك وسيارتك الكهربائية.', 'electric-car'],
    ['1992', 'أكاساكي وأمانو وناكامورا', 'توصلوا إلى دايود يضيء بأزرق ساطع في أوائل التسعينيات، ونالوا نوبل 2014.', 'من الأزرق صار الضوء الأبيض ممكنًا، فجاءت لمبات LED الموفرة.', 'diode']]],
};
const SRC = [['EIA: تاريخ الكهرباء', 'https://www.eia.gov/kids/history-of-energy/timelines/electricity.php'], ['NASA: تسلسل الكهرباء والمغناطيس', 'https://pwg.gsfc.nasa.gov/Electric/Echron.htm'], ['PBS: خط زمني', 'https://www.pbs.org/tesla/res/res_electime.html'], ['نوبل 2014: LED الأزرق', 'https://nobelprize.org/prizes/physics/2014/popular-information'], ['نوبل 2019: بطارية الليثيوم', 'https://www.nobelprize.org/prizes/chemistry/2019/press-release/'], ['كولوم 1785', 'https://www.aps.org/apsnews/2016/06/coulomb-measures-electric-force'], ['جوزيف هنري', 'https://phy.princeton.edu/department/history/faculty-history/joseph-henry'], ['كيرشوف', 'https://www.britannica.com/biography/Gustav-Robert-Kirchhoff'], ['معادلات ماكسويل', 'https://iop.org/explore-physics/big-ideas-physics/maxwells-equations'], ['ستانلي 1886', 'https://ethw.org/Milestones:Alternating_Current_Electrification,_1886'], ['ثلاثي الأطوار 1891', 'https://ethw.org/Milestones:Long_Distance_Electric_Power_Transmission_Using_Three-Phase_Alternating_Current,_1891'], ['شتاينمتز', 'https://life.ieee.org/2024/11/charles-proteus-steinmetz-unlikely-giant'], ['الموصلية الفائقة 1911', 'https://www.aps.org/apsnews/2007/04/this-month-in-physics-history'], ['جلبرت', 'https://www.britannica.com/biography/William-Gilbert'], ['فرانكلين والطائرة', 'https://founders.archives.gov/documents/Franklin/01-04-02-0135'], ['وفاة ريخمان 1753', 'https://founders.archives.gov/documents/Franklin/01-05-02-0064'], ['رسالة فولتا 1800', 'https://makingscience.royalsociety.org/items/l-and-p_11_137/letter-account-of-electricity-excited-by-contact-and-conducting-substances-of-different-kinds-from-alessandro-volta-to-joseph-banks'], ['فولتا ونابليون', 'https://catalogo.museogalileo.it/biografia/AlessandroVolta.html'], ['زيبك: سيرته', 'https://www.kirj.ee/public/Engineering/2007/issue_4/eng-2007-4-2.pdf'], ['مغناطيس هنري', 'https://siarchives.si.edu/history/featured-topics/henry/electromagnetism'], ['بيرل ستريت: عدد الزبائن', 'https://www.census.gov/about/history/stories/monthly/2026/september-2026.html'], ['لمبة سوان', 'https://americanhistory.si.edu/lighting/bios/swan.htm'], ['براءة إديسون', 'https://www.archives.gov/milestone-documents/thomas-edisons-patent-application-for-the-light-bulb'], ['معرض فرانكفورت', 'https://www.lindahall.org/about/news/scientist-of-the-day/mikhail-dolivo-dobrovolsky'], ['غودإناف', 'https://www.nobelprize.org/prizes/chemistry/2019/goodenough/facts'], ['ستيفن غراي', 'https://www.lindahall.org/about/news/scientist-of-the-day/stephen-gray'], ['غالفاني', 'https://www.britannica.com/biography/Luigi-Galvani'], ['تأثير زيبك', 'https://thermoelectrics.ms.northwestern.edu/thermoelectrics/history.html'], ['قانون لنز', 'https://www.britannica.com/science/Lenzs-law'], ['جول', 'https://royalsocietypublishing.org/rsnr/article/76/1/117/48392/Joule-s-1840-manuscript-on-the-production-of-heat'], ['بلانتيه', 'https://www.britannica.com/biography/Gaston-Plante'], ['سيمنز', 'https://www.britannica.com/biography/Werner-von-Siemens'], ['غرام', 'https://www.invent.org/inductees/zenobe-theophile-gramme'], ['هول', 'https://hub.jhu.edu/2020/01/07/hall-effect-2501-em1-art1-rea'], ['الأخوان كوري', 'https://www.aps.org/apsnews/2014/03/this-month-in-physics-history'], ['طومسون', 'https://www.aps.org/apsnews/2000/10/discovery-of-the-electron'], ['فليمنغ', 'https://www.aps.org/apsnews/2024/10/ambrose-fleming-patents-vacuum-tube'], ['أورستد', 'https://www.aps.org/apsnews/2008/07/1820-oersted-electromagnetism'], ['أوم', 'https://mathshistory.st-andrews.ac.uk/Biographies/Ohm'], ['فاراداي', 'https://mathshistory.st-andrews.ac.uk/Biographies/Faraday'], ['بطارية فولتا', 'https://knowledge.electrochem.org/encycl/art-v01-volta.htm'], ['جرة لايدن', 'https://www.britannica.com/science/electromagnetism/Invention-of-the-Leyden-jar'], ['بيرل ستريت', 'https://ethw.org/Milestones:Pearl_Street_Station,_1882'], ['تسلا', 'https://spectrum.ieee.org/may-1888-tesla-files-his-patents-for-electric-motor'], ['هيرتز', 'https://ethw.org/Milestones:First_Generation_and_Experimental_Proof_of_Electromagnetic_Waves%2C_1886-1888'], ['الترانزستور', 'https://harvest.aps.org/v2/journals/articles/10.1103/RevModPhys.71.S336/fulltext'], ['كيلبي', 'https://www.computerhistory.org/siliconengine/all-semiconductor-solid-circuit-is-demonstrated'], ['سوان وإديسون', 'https://ethw.org/Edison%27s_Incandescent_Lamp']];
const faces = l => l.length ? `<div class="faces">${l.map(([f, n, w, h, credit, page]) => `<figure><img src="img/people/${f}.webp" alt="صورة ${n}" width="${w}" height="${h}" loading="lazy"><figcaption><b>${n}</b><a href="${esc(page)}" target="_blank" rel="noopener"><bdi>${esc(credit)}</bdi></a></figcaption></figure>`).join('')}</div>` : '';
// وجوه أصحاب الاكتشاف بجانب الاسم، والصورة الكبيرة ومصدرها داخل القصة
const heads = l => l.length ? `<span class="heads">${l.map(([f, n, w, h]) => `<img src="img/people/${f}.webp" alt="${n}" title="${n}" width="${w}" height="${h}" loading="lazy">`).join('')}</span>` : '';
const more = ([l, w]) => `<h3>مواقف من القصة</h3><ul>${l.map(x => `<li>${rich(x)}</li>`).join('')}</ul><p class="hint">للاستزادة: ${w.map(x => `<a href="https://en.wikipedia.org/wiki/${x}" target="_blank" rel="noopener"><bdi>${esc(decodeURIComponent(x).replaceAll('_', ' '))}</bdi></a>`).join('، ')}</p>`;
/** حقبة واحدة: جملتها ثم أصحاب الاكتشافات. */
const era = k => { const [, lead, list] = ERA[k]; return `<p>${rich(lead)}</p>
    <ol class="three tline">${list.map(([y, who, what, use, t], i) => `<li><b>${art(k, i)}${esc(y)}</b><div>${heads(PEOPLE[k][i])}<h2>${esc(who)}</h2><p>${rich(what)}</p><p class="hint">${rich(use)}</p><a href="#topic-${t}">افتح الدرس</a></div><details class="life"><summary>اقرأ القصة</summary>${faces(PEOPLE[k][i])}${LIVES[k][i].map((x, n) => `${n === 4 ? more(MORE[k][i]) : ''}<h3>${HEAD[n]}</h3><p>${rich(x)}</p>`).join('')}</details></li>`).join('')}</ol>`; };
export { ERA };
export default async function (tab = '') {
  if (tab !== 'all' && !Object.hasOwn(ERA, tab)) tab = '';
  const title = 'من اكتشف ماذا', name = ERA[tab]?.[0] ?? 'الكل';
  const el = make(`<div>${pageHead({ path: [['#more', 'المزيد']], title })}<section><div class="wrap safe">${tabNav('الحقب', 'timeline', Object.entries(ERA).map(([k, [t]]) => [k, t]), tab)}<div class="host">${tab === 'all' ? Object.keys(ERA).map(k => `<h2 class="tabh">${ERA[k][0]}</h2>${era(k)}`).join('') : era(tab)}</div>
    <details class="refs"><summary>المراجع</summary><ul>${SRC.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener"><bdi>${n}</bdi></a></li>`).join('')}</ul><p class="hint">أغلب الاكتشافات شارك فيها كثيرون. هنا الأسماء الأشهر فقط.</p></details></div></section></div>`);
  return { el, title: tab ? `${title}: ${name}` : title, after() { $('.tabs3 [aria-current]', el)?.scrollIntoView?.({ block: 'nearest', inline: 'center' }); } };
}
