// صفحات ثابتة خفيفة تقرؤها محركات البحث ومن لا يعمل عنده JavaScript، مع خريطة الموقع وصفحة 404.
// كلها مولّدة من content/ عبر npm run build:sw، فلا تعدّلها يدويًا.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { EN, MARK, NAME, TAG } from '../js/brand.js';
import { TOOLS } from '../js/nav.js';
import { eq, esc, rich } from '../js/ui.js';
const root = new URL('../', import.meta.url), text = p => readFileSync(new URL(p, root), 'utf8'), read = p => JSON.parse(text('content/' + p));
export const BASE = text('index.html').match(/rel="canonical" href="([^"]+)"/)[1];
const KINDS = { terms: ['قاموس المصطلحات الكهربائية', 'مصطلحات الكهرباء والإلكترونيات بالعربية والإنجليزية، ومعنى كل منها بكلام بسيط.'], laws: ['قوانين الكهرباء ومعادلاتها', 'قوانين الكهرباء مع رموزها ووحداتها ومثال على كل قانون.'], symbols: ['رموز المخططات الكهربائية', 'أسماء رموز المخططات وحروفها ووظيفة كل قطعة.'], units: ['وحدات القياس الكهربائية', 'الفولت والأمبير والأوم وغيرها: ما تقيسه كل وحدة وكيف.'], parts: ['المكونات الكهربائية والإلكترونية', 'عمل كل قطعة وأرقامها وأعطالها.'], devices: ['كيف تعمل الأجهزة الكهربائية', 'ما يحدث داخل كل جهاز خطوة بخطوة، وأرقامه وأعطاله.'] };
const plain = t => String(t).replace(/<[^>]+>/g, '').replace(/[*`_{}|]/g, ' ').replace(/\s+/g, ' ').trim(), cut = (t, n = 155) => { t = plain(t); return t.length <= n ? t : t.slice(0, t.lastIndexOf(' ', n)) + '…'; };
const ld = o => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...o }).replace(/</g, '\\u003c')}</script>`;
const crumb = l => ({ '@type': 'BreadcrumbList', itemListElement: l.map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: BASE + u })) });

function page({ url, up, title, desc, body, data, trail, open, type = 'article' }) {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'">
<title>${esc(title)} | ${NAME}</title><meta name="description" content="${esc(cut(desc))}"><link rel="canonical" href="${BASE + url}">
<meta property="og:type" content="${type}"><meta property="og:locale" content="ar_AR"><meta property="og:site_name" content="${NAME}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(cut(desc))}"><meta property="og:url" content="${BASE + url}"><meta property="og:image" content="${BASE}icons/share.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}icons/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="${up}css/fonts.css"><link rel="stylesheet" href="${up}css/lite.css">
${ld({ '@graph': [data, crumb(trail)] })}</head>
<body><header><a class="logo" href="${up}"><svg viewBox="0 0 44 32" aria-hidden="true">${MARK}</svg><span><b>${NAME}</b><small>${TAG}</small></span></a></header>
<main><nav aria-label="مسار التصفح">${trail.slice(0, -1).map(([n, u]) => `<a href="${up + u}">${esc(n)}</a>`).join(' ‹ ')}</nav>
${body}
<p><a class="open" href="${up}#${open}">افتح النسخة التفاعلية بالرسوم والمجسمات</a></p></main>
<footer><p><b>للتعلّم فقط.</b> لا تعمل على دوائر حيّة أو جهد الشبكة ما لم تكن مؤهلًا لذلك.</p><p><a href="${up}">${NAME}</a>، <a href="${up}r/">فهرس الصفحات</a>، <a href="${up}#privacy">سياسة الخصوصية</a></p></footer></body></html>
`;
}
const list = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const answer = a => Array.isArray(a) ? `<ol>${a.map(l => `<li>${rich(l)}</li>`).join('')}</ol>` : `<p>${rich(a)}</p>`;

export function pages() {
  const out = {}, map = [['', null]], { sections } = read('index.json'), topics = sections.flatMap(s => s.topics.filter(t => t.added).map(t => ({ ...t, s }))), by = new Map(topics.map(t => [t.id, t]));
  const home = [NAME, ''], idx = ['فهرس الصفحات', 'r/'], org = { '@type': 'Organization', name: NAME, alternateName: EN, url: BASE };
  for (const t of topics) {
    const { d, zero, refs, plain: say = t.desc } = read(`gen/t-${t.id}.json`), url = `r/${t.id}/`;
    const near = [...(t.related || []).map(x => by.get(x)).filter(Boolean), ...topics.filter(x => x.s === t.s && x !== t)].filter((x, i, a) => a.indexOf(x) === i).slice(0, 6);
    out[url + 'index.html'] = page({ url, up: '../../', title: t.title, desc: say, open: 'topic-' + t.id, trail: [home, idx, [t.title, url]],
      data: { '@type': 'TechArticle', headline: t.title, alternativeHeadline: t.en, description: cut(say), inLanguage: 'ar', datePublished: t.added, articleSection: t.s.title, educationalLevel: t.level, isAccessibleForFree: true, url: BASE + url, publisher: org, author: org, citation: refs.map(r => ({ '@type': 'CreativeWork', name: r.name, url: r.url })) },
      body: `<h1>${esc(t.title)}</h1><p class="en" dir="ltr">${esc(t.en)}</p><p class="lead">${esc(say)}</p>
<h2 id="simple">من الصفر</h2><ol>${zero.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>${zero.tip ? `<p class="keep">${esc(zero.tip)}</p>` : ''}
<h2 id="definition">التعريف العلمي</h2><p>${rich(d.definition)}</p><h2 id="principle">كيف يعمل</h2><p>${rich(d.principle)}</p>${d.deep.map(x => `<h3>${esc(x.q)}</h3>${answer(x.a)}`).join('')}
<h2 id="parts">الأجزاء ووظائفها</h2><dl>${d.parts.map(p => `<dt>${esc(p.name)} <bdi>${esc(p.en)}</bdi></dt><dd>${rich(p.fn)}</dd>`).join('')}</dl>
<h2 id="steps">خطوة بخطوة</h2><ol>${d.steps.map(s => `<li><b>${esc(s.t)}:</b> ${rich(s.d)}</li>`).join('')}</ol>
<h2 id="equations">المعادلات</h2>${d.equations.map(e => `<h3>${esc(e.name)}</h3>${eq(e.eq)}<p>${rich(e.note)}</p>`).join('')}
<h2 id="uses">التطبيقات</h2><dl>${d.uses.map(u => `<dt>${esc(u.t)}</dt><dd>${rich(u.d)}</dd>`).join('')}</dl>
<h2 id="faults">أعطال شائعة</h2><dl>${d.faults.map(f => `<dt>${esc(f.sign)}</dt><dd>${rich(f.cause)} ${rich(f.check)}</dd>`).join('')}</dl>
<h2 id="safety">السلامة</h2><p class="warn">${rich(d.safety)}</p><h2 id="summary">الخلاصة</h2>${list(d.summary.map(rich))}
${refs.length ? `<h2 id="refs">المراجع</h2>${list(refs.map(r => `<a href="${esc(r.url)}" rel="noopener">${esc(r.name)}</a> <bdi>${esc(r.by)}</bdi>`))}` : ''}
<h2 id="related">مواضيع مرتبطة</h2>${list(near.map(x => `<a href="../${x.id}/">${esc(x.title)}</a>`))}` });
    map.push([url, t.added]);
  }
  for (const [k, [title, desc]] of Object.entries(KINDS)) {
    const { items } = read(`library/${k}.json`), url = `r/${k}/`, cats = [...new Set(items.map(x => x.cat))];
    const item = (x, i) => `<article id="i-${i}"><h3>${esc(x.name)} <bdi>${esc(x.en)}</bdi></h3>${x.eq ? eq(x.eq) : ''}<p>${rich(x.g || x.d)}</p>${x.g && x.d !== x.g ? `<p>${rich(x.d)}</p>` : ''}${x.flow ? `<ol>${x.flow.map(([a, b]) => `<li><b>${esc(a)}:</b> ${rich(b)}</li>`).join('')}</ol>` : ''}${x.x ? `<p>${rich(x.x)}</p>` : ''}${x.bad ? `<p><b>أعطاله:</b> ${rich(x.bad)}</p>` : ''}<p class="go"><a href="../../#library-${k}-${i}">التفاصيل والرسم</a>${by.has(x.topic) ? `، <a href="../${x.topic}/">${esc(by.get(x.topic).title)}</a>` : ''}</p></article>`;
    const data = k === 'terms' ? { '@type': 'DefinedTermSet', name: title, inLanguage: 'ar', url: BASE + url, hasDefinedTerm: items.map((x, i) => ({ '@type': 'DefinedTerm', name: x.name, alternateName: x.en, description: cut(x.d), url: `${BASE + url}#i-${i}` })) }
      : { '@type': 'CollectionPage', name: title, description: desc, inLanguage: 'ar', url: BASE + url, publisher: org };
    out[url + 'index.html'] = page({ url, up: '../../', title, desc, open: 'library-' + k, data, trail: [home, idx, [title, url]], body: `<h1>${title}</h1><p class="lead">${desc}</p>${cats.map(c => `<h2>${esc(c)}</h2>${items.map((x, i) => x.cat === c ? item(x, i) : '').join('')}`).join('')}` });
    map.push([url, null]);
  }
  {
    const url = 'r/games/', title = 'العب وتعلّم: ألعاب توصيل الكهرباء', desc = 'ألعاب عربية مجانية ثلاثية الأبعاد تتعلم بها توصيل المفتاح واللمبة والمقبس والفيش ومفاتيح الدرج والجرس ومروحة الشفط وأنواع الإضاءة، ويحاكي التوصيل الخاطئ عطله الحقيقي دون خطر.', go = (k, t) => `<p class="go"><a href="../../#games-${k}">${t}</a></p>`;
    out[url + 'index.html'] = page({ url, up: '../../', title, desc, open: 'games', type: 'website', trail: [home, idx, ['العب وتعلّم', url]], data: { '@type': 'LearningResource', name: title, description: desc, learningResourceType: 'لعبة تعليمية', inLanguage: 'ar', isAccessibleForFree: true, url: BASE + url, publisher: org },
      body: `<h1>العب وتعلّم</h1><p class="lead">${desc}</p>
<h2>1. المفتاح واللمبة</h2><p>تبدأ من الطبلون، وتتبع الأسلاك داخل الجدار إلى الغرفة، ثم توصّل المفتاح واللمبة:</p>${list(['الطور (البني) من القاطع إلى الطرف COM في المفتاح.', 'سلك اللمبة من الطرف L1 في المفتاح إلى الطرف L في اللمبة.', 'المحايد (الأزرق) من الطرف N في اللمبة إلى المصدر، ولا يمر بالمفتاح.'])}${go('switch', 'العب مرحلة المفتاح واللمبة')}
<h2>2. المفتاح المزدوج</h2><p>زران ولمبتان: الطور إلى الطرف المشترك COM، ومن L1 لكل زر سلك إلى لمبته، والمحايد إلى اللمبتين مباشرة.</p>${go('double', 'العب مرحلة المفتاح المزدوج')}
<h2>3. لمبات على التوازي</h2><p>لكل لمبة طريقها بين الطور والمحايد، فتأخذ الجهد كاملًا، وإن فككت واحدة بقيت البقية تعمل. وهكذا توصَّل لمبات البيت.</p>${go('parallel', 'العب مرحلة التوازي')}
<h2>4. لمبات على التوالي</h2><p>طريق واحد يمر باللمبات الثلاث، فينقسم الجهد بينها ويخفت الضوء، وإن فككت واحدة انطفأت كلها.</p>${go('series', 'العب مرحلة التوالي')}
<h2>5. المقبس</h2><p>توصّل الأسلاك الثلاثة من خلف المقبس، وتشدّ البراغي، وتضبطه بميزان الماء، ثم تفحصه.</p>${go('socket', 'العب مرحلة المقبس')}
<h2>6. المقبس المزدوج</h2><p>مقبسان في لوح واحد. شرائح النحاس تصل بينهما من الداخل، فيكفيهما سلك طور ومحايد وأرضي.</p>${go('twin', 'العب مرحلة المقبس المزدوج')}
<h2>7. عدة مقابس</h2><p>يدخل السلك المقبس الأول، ومن الأطراف نفسها يخرج إلى الثاني ثم الثالث. وفي الأخير سلك واحد من كل لون. وإن ارتخى سلك في الأول انقطع ما بعده.</p>${go('chain', 'العب مرحلة عدة مقابس')}
<h2>8. الفيش</h2><p>توصّل الفيش البريطاني (النوع G) من الداخل: الأرضي فوق، والمحايد يسار، والطور يمين عند الفيوز والأرجل بعيدة عنك. ثم تركّب الفيوز وتدخله في المقبس.</p>${go('plug', 'العب مرحلة الفيش')}
<h2>اصنع توصيلة</h2><p>كيبل بثلاثة أسلاك مقطع كل منها 1.5 mm²، وعلبة فيها ثلاثة مقابس على التوازي، وفيش بفيوز. توصّل L مع L وN مع N والأرضي مع الأرضي، ثم تفحصها قبل إدخالها في الجدار، ثم ترى ماذا يفعل الحمل الزائد بكيبلها.</p>${go('extension', 'العب مرحلة اصنع توصيلة')}
<h2>القاطع يفصل</h2><p>أربعة أجهزة على دائرة واحدة، والقاطع يفصل كل مرة. تنزع الأجهزة ثم تعيدها واحدًا بعد آخر حتى تعرف السبب: حمل زائد يفصل بهدوء بعد مدة، أو تماس يفصل في لحظته، أو تسرب يُسقط حماية التسرب وحدها.</p>${go('tripping', 'العب القاطع يفصل')}
<h2>إنقاذ مصعوق</h2><p>افصل القاطع قبل أن تلمس المصاب، ثم اتصل بالإسعاف، ثم افحص تنفسه، ثم اضغط وسط صدره من 100 إلى 120 ضغطة في الدقيقة. وهذا لا يغني عن دورة إسعاف.</p>${go('rescue', 'العب إنقاذ مصعوق')}
<h2>مفتش السلامة</h2><p>ثلاث غرف في بيت عادي: صالة ومطبخ وحمام، وفيها أحد عشر خطرًا مثل سلك تحت السجادة، وتوصيلة داخل توصيلة، ومجفف شعر عند حوض الماء. تكتشف الخطر، وتعرف سببه، ثم تصلحه.</p>${go('inspect', 'العب مفتش السلامة')}
<h2>أصلح الجهاز</h2><p>غلاية ومكواة لا تسخنان، وغلاية تُسقط حماية التسرب. تنزع الفيش، ثم تقيس المقاومة من طرف إلى طرف، ثم قطعة قطعة، ثم عزل العنصر عن الهيكل.</p>${go('repair', 'العب أصلح الجهاز')}
<h2>سخان الماء</h2><p>السخان له قاطع وحده ومفتاح قطبين يقطع الطور والمحايد معًا. توصّل خمسة أسلاك في المفتاح وثلاثة في السخان، ثم تملأ الخزان قبل التشغيل وتضبط الحرارة على 60 درجة.</p>${go('boiler', 'العب سخان الماء')}
<h2>حساس الحركة</h2><p>الحساس يحتاج طورًا دائمًا ومحايدًا، ويخرج منه الطور إلى اللمبة عند الحركة. بعد التوصيل تضبط ثلاثة ضوابط: الزمن والحساسية والضوء.</p>${go('motion', 'العب حساس الحركة')}
<h2>اللمبة الذكية</h2><p>وحدة Wi-Fi بخمسة أطراف بين المفتاح واللمبة: L وN للتغذية، وSW للمفتاح، وO للمبة. ثم تشغّل اللمبة من جوال داخل اللعبة ومن مفتاح الجدار، حتى لو انقطعت الشبكة.</p>${go('smartlight', 'العب اللمبة الذكية')}
<h2>المقبس الذكي</h2><p>تقرأ حد التيار، وتختار الجهاز المناسب من بين مروحة ومدفأة وثلاجة وغسالة، ثم تربط المقبس بالجوال وتجرّب انقطاع الشبكة.</p>${go('smartplug', 'العب المقبس الذكي')}
<h2>الأشعة تحت الحمراء</h2><p>وحدة ترسل ومضات الريموت نفسها إلى المكيف والتلفزيون. تضعها حيث يصل ضوؤها، ثم تتحكم في الجهازين من الجوال، وتعرف لماذا لا تناسب كل جهاز.</p>${go('irblaster', 'العب الأشعة تحت الحمراء')}
<h2>الستارة الذكية</h2><p>تضبط حدّي المحرك، وتوصّل وحدة التحكم والمحرك، ثم تعايرها وتفتح الستارة كاملة أو بنسبة من الجوال.</p>${go('curtain', 'العب الستارة الذكية')}
<h2>إنارة تعمل عند الظلام</h2><p>خلية ضوئية بثلاثة أطراف تضيء اللمبة عند الغروب. تضبط حد الضوء، وتعرف لماذا ترتجف اللمبة إن وقع ضوؤها على الخلية.</p>${go('dusk', 'العب إنارة تعمل عند الظلام')}
<h2>مروحة السقف</h2><p>توصّل منظم السرعة والمروحة، ثم تكتشف لماذا تطن المروحة ولا تدور: المكثف.</p>${go('ceilfan', 'العب مروحة السقف')}
<h2>خزان الماء بالعوامة</h2><p>العوامة تشغّل المضخة حين ينقص الماء وتوقفها حين يمتلئ الخزان. تختار سلك الملء الصحيح، وتعرف حد تيار العوامة.</p>${go('tank', 'العب خزان الماء بالعوامة')}
<h2>كاشف الدخان</h2><p>كاشف في كل طابق وفي الممر وغرف النوم، وكاشف حرارة في المطبخ. ثم تربطها معًا، فإذا كشف واحد صفّرت كلها.</p>${go('smoke', 'العب كاشف الدخان')}
<h2>ألواح شمسية للبيت</h2><p>البطارية بالمنظم أولًا، ثم الألواح، ثم العاكس. وبعدها تختار ما يعمل في ليلة صافية وليلة بعد يوم غائم.</p>${go('solar', 'العب ألواح شمسية للبيت')}
<h2>شاحن السيارة</h2><p>شاحن 7.4 كيلوواط يسحب 32 أمبير ساعات. تختار القاطع وغلظ السلك ونوع حماية التسرب، ثم ترى كيف يتفاهم الشاحن مع السيارة قبل وصول الكهرباء.</p>${go('evcharge', 'العب شاحن السيارة')}
<h2>وفّر الفاتورة</h2><p>ستة أجهزة تستهلك 780 كيلوواط ساعة في الشهر. تعرف الأكبر استهلاكًا، ثم تنزل إلى 450 مع الحفاظ على راحة أهل البيت.</p>${go('bill', 'العب وفّر الفاتورة')}
<h2>9. طرف سلم</h2><p>لمبة واحدة من مكانين، بمفتاحي طرف:</p>${list(['الطور إلى COM في المفتاح السفلي.', 'سلكا الوصل بين L1 وL2 في المفتاحين.', 'من COM في المفتاح العلوي إلى اللمبة، والمحايد إلى اللمبة مباشرة.'])}${go('stairs', 'العب مرحلة طرف سلم')}
<h2>10. وسط سلم</h2><p>للتحكم من ثلاثة أماكن يوضع بين المفتاحين مفتاح وسط بأربعة أطراف: زوج للسفلي وزوج للعلوي، وكل ضغطة تعكس وصلهما.</p>${go('middle', 'العب مرحلة وسط سلم')}
<h2>11. الجرس</h2><p>الطور إلى مفتاح الجرس، ومنه إلى الجرس، والمحايد إلى الجرس مباشرة. المفتاح ضاغط يفصل عند رفع الإصبع.</p>${go('bell', 'العب مرحلة الجرس')}
<h2>12. مفتاح السحب</h2><p>مفتاح في سقف الحمام يتدلى منه حبل عازل. الطور إلى COM، ومن L1 إلى اللمبة، ويبقى L2 فارغًا، ولا يدخله المحايد.</p>${go('pull', 'العب مرحلة مفتاح السحب')}
<h2>13. مروحة الشفط</h2><p>مروحة حمام بمؤقت: طور دائم في L، وطور من مفتاح اللمبة في T، ومحايد في N. فتبقى تدور بعد إطفاء اللمبة. وإطفاء اللمبة لا يعزلها، فافصل القاطع قبل فتحها.</p>${go('fan', 'العب مرحلة مروحة الشفط')}
<h2>14. سبوت لايت</h2><p>سبوت GU10 يدخل فتحة في السقف المستعار ويمسكه نابضان. لمبته تُبدّل وحدها وتعمل بجهد البيت: الطور في L، والمحايد في N، والأرضي لهيكله المعدني.</p>${go('spot', 'العب مرحلة سبوت لايت')}
<h2>15. داون لايت</h2><p>لوح LED مدفون في السقف يعمل بمحوّل. الدخل L وN من كهرباء البيت، والمخرج الموجب للأحمر والسالب للأسود. وكهرباء البيت على المخرج تتلفه.</p>${go('down', 'العب مرحلة داون لايت')}
<h2>16. اللمبة الدائرية</h2><p>لمبة تُثبّت على سطح السقف. داخلها قاعدة معدنية وحلقة LED ومحوّل. وفي الحمام اختر IP44 على الأقل.</p>${go('round', 'العب مرحلة اللمبة الدائرية')}
<h2>17. اللمبة الأنبوبية</h2><p>أنبوب LED محوّله في داخله. هذا النوع يأخذ L وN من طرف واحد، والحامل الآخر يمسكه فقط. واقرأ الملصق، فبعضه يُغذّى من الطرفين.</p>${go('tube', 'العب مرحلة اللمبة الأنبوبية')}
<h2>18. النجفة</h2><p>ثلاث لمبات في L1 على الزر الأول، ولمبتان في L2 على الثاني، ومحايد واحد مشترك، وأرضي لجسمها المعدني. ويحملها خطاف لا أسلاكها.</p>${go('chandelier', 'العب مرحلة النجفة')}
<h2>19. الديمر</h2><p>يحل محل المفتاح: الطور في L، ومن LOAD إلى اللمبة، ويبقى L1 فارغًا. ويحتاج لمبة مكتوبًا عليها Dimmable.</p>${go('dimmer', 'العب مرحلة الديمر')}
<h2>20. شريط LED</h2><p>شريط بجهد منخفض عبر محوّل: L وN والأرضي في الدخل، والأحمر في الموجب والأسود في السالب. ولا يُقص إلا عند علامة القص.</p>${go('strip', 'العب مرحلة شريط LED')}
<h2>21. مقبس USB</h2><p>توصيله كالمقبس العادي بثلاثة أسلاك، وفي ظهره محوّل صغير إلى 5 فولت مستمرة.</p>${go('usb', 'العب مرحلة مقبس USB')}
<h2>22. مقبس الأحمال العالية</h2><p>للفرن والمكيف الكبير قاطع خاص وسلك غليظ ومقبس يتحمل التيار. وتكبير القاطع وحده يحرق السلك.</p>${go('heavy', 'العب مرحلة مقبس الأحمال العالية')}
<h2>23. مقبس التلفزيون</h2><p>كيبل محوري فيه قلب نحاسي يحمل الإشارة وشبكة تحميها. القلب في البرغي الأوسط، والشبكة تحت المشبك، ولا يتلامسان. ولا قاطع له، لكنه يُبعد عن أسلاك الكهرباء.</p>${go('tv', 'العب مرحلة مقبس التلفزيون')}
<h2>24. مقبس الإنترنت</h2><p>أربعة أزواج مجدولة تُكبس في فتحات ملونة بترتيب T568B: البرتقالي 1 و2، والأخضر 3 و6، والأزرق 4 و5، والبني 7 و8. وسلك واحد مرتخٍ قد يخفض السرعة إلى 100 ميجابت.</p>${go('lan', 'العب مرحلة مقبس الإنترنت')}
<h2>25. مقبس الهاتف</h2><p>خط الهاتف سلكان يحملان نحو 48 فولت مستمرًا، ويرتفع إلى نحو 90 فولت عند الرنين. الأزرق في الأحمر، والأبيض المخطط بالأزرق في الأخضر، والزوج البرتقالي احتياطي لخط ثانٍ.</p>${go('phone', 'العب مرحلة مقبس الهاتف')}
<h2>26. ابحث عن العطل</h2><p>اللمبة لا تضيء: قِس عند القاطع، ثم دخل المفتاح وخرجه، ثم بين طرفي اللمبة، ثم بين المحايد والأرضي. يقع العطل بين آخر نقطة سليمة وأول نقطة معطلة.</p>${go('hunt', 'العب مرحلة ابحث عن العطل')}
<h2>27. لوحة البيت</h2><p>توزّع الأجهزة على الدوائر، وتحسب تيار كل جهاز، وتختار لكل حمل سلكه وقاطعه. ثم توصّل اللوحة: من العداد إلى القاطع الرئيسي، ثم حماية التسرب، ثم قاطع لكل دائرة يناسب سلكها. ومحايد كل دائرة يعود إلى القضيب الذي بعد الحماية.</p>${go('board', 'العب مرحلة لوحة البيت')}
<h2>دوائر التحكم: القاطع</h2><p>لوحة فيها سكك ومجارٍ، وبجانب القاطع روزتات المحايد. يُعلَّق القاطع من أعلاه ثم يُضغط أسفله، والمصدر ثلاثة أطوار على القاطع الثلاثي، ومن أحدها كبري إلى أعلى قاطع التحكم، ويخرج سلك التحكم من تحت. داخله ملف يفصل القصر فورًا، وشريحة حرارية تفصل الحمل الزائد ببطء.</p>${go('cbreaker', 'العب مرحلة قاطع التحكم')}
<h2>دوائر التحكم: الكونتاكتور</h2><p>مغناطيس كهربائي يحرّك مفاتيح كبيرة. ملفه بين A1 وA2، وتلامسات القدرة ⁦1-2⁩ و⁦3-4⁩ و⁦5-6⁩ تُغلق معًا، والمساعد ⁦13-14⁩ لدائرة التحكم. جهد الملف يجب أن يساوي جهد دائرة التحكم، وإلا طنّ أو احترق.</p>${go('contactor', 'العب مرحلة الكونتاكتور')}
<h2>دوائر التحكم: الإيقاف والتشغيل</h2><p>ضاغطان على باب اللوحة: الإيقاف مغلق في الراحة NC، والتشغيل مفتوح NO. تمر الكهرباء من القاطع إلى الإيقاف ثم التشغيل ثم الملف A1. والتلامس المساعد 13 و14 يوازي ضاغط التشغيل، فيبقى الكونتاكتور عاملًا بعد رفع إصبعك، وهذا هو التثبيت الذاتي أو الإبقاء الذاتي، ويتوقف بالإيقاف أو بانقطاع الكهرباء.</p>${go('startstop', 'العب مرحلة الإيقاف والتشغيل')}
<h2>دوائر التحكم: لمبات البيان</h2><p>لمبتان على الباب تخبرانك بحالة الكونتاكتور دون أن تفتح اللوحة. الخضراء من نقطة مفتوحة في الراحة 53 و54، فتضيء عند التشغيل. والحمراء من نقطة مغلقة 61 و62، فتضيء عند التوقف. واللمبة المطفأة ليست دليلًا على انقطاع الكهرباء: قِس قبل أن تلمس.</p>${go('lamps', 'العب مرحلة لمبات البيان')}
<h2>دوائر التحكم: محرك بكونتاكتور</h2><p>دائرة القدرة: الأطوار الثلاثة من القاطع الثلاثي إلى أطراف الكونتاكتور 1 و3 و5، وتخرج من 2 و4 و6 إلى U1 وV1 وW1 في المحرك. بطاقة المحرك تحدد جسوره: نجمة أم مثلث. وتبديل أي طورين يعكس الدوران. وإذا انقطع طور طنّ المحرك ولم يدر، وسخن بسرعة.</p>${go('motor', 'العب مرحلة محرك بكونتاكتور')}
<h2>دوائر التحكم: الأوفرلود</h2><p>حارس المحرك من الحمل الزائد وانقطاع الطور. يمر تيار الأطوار على ثلاث شرائح تنحني بالحرارة، فتفتح النقطة ⁦95-96⁩ ويسقط الكونتاكتور، وتغلق ⁦97-98⁩ فتضيء لمبة العطل. يُضبط على تيار بطاقة المحرك، ويُعاد بزر RESET بعد معرفة السبب. ولا يغني عن القاطع، لأنه لا يحمي من القصر.</p>${go('overload', 'العب مرحلة الأوفرلود')}
<h2>ماذا يحدث إن أخطأت؟</h2><p>ترى العطل الذي يسببه التوصيل: صعقة، أو هيكلًا مكهربًا، أو قصرًا يفصل القاطع، أو مفتاحًا لا يطفئ اللمبة. ثم تعرف السبب وتعيد المحاولة.</p>` });
    map.push([url, null]);
  }
  out['r/tools/index.html'] = page({ url: 'r/tools/', up: '../../', title: 'أدوات الكهرباء', desc: `أدوات ${NAME}: الأعطال ورموزها، والصيانة الوقائية، والحاسبة، وقراءة المخططات.`, open: '#tools', type: 'website', trail: [['الرئيسية', ''], ['الأدوات', 'r/tools/']], data: { '@type': 'CollectionPage', name: 'أدوات الكهرباء', url: BASE + 'r/tools/', inLanguage: 'ar' },
    body: `<h1>أدوات الكهرباء</h1><ul>${TOOLS.map(t => `<li><a href="../../#${t.id}">${esc(t.title)}</a>: ${esc(t.desc)}</li>`).join('')}</ul>` });
  map.push(['r/tools/', null]);
  out['r/index.html'] = page({ url: 'r/', up: '../', title: 'فهرس الصفحات', desc: `كل مواضيع ${NAME} في صفحة واحدة، بنسخة خفيفة تُقرأ على أي جهاز وتُطبع.`, open: 'explore', type: 'website', trail: [home, idx], data: { '@type': 'CollectionPage', name: 'فهرس الصفحات', inLanguage: 'ar', url: BASE + 'r/', publisher: org },
    body: `<h1>فهرس الصفحات</h1><p class="lead">نسخة خفيفة من كل موضوع: نص كامل بلا رسوم متحركة، تصلح للشبكة البطيئة وللطباعة.</p><h2>العب وتعلّم</h2>${list(['<a href="games/">ألعاب توصيل الكهرباء</a>'])}<h2>المكتبة</h2>${list(Object.entries(KINDS).map(([k, [t]]) => `<a href="${k}/">${t}</a>`))}${sections.map(s => `<h2>${esc(s.title)}</h2>${list(s.topics.filter(t => t.added).map(t => `<a href="${t.id}/">${esc(t.title)}</a>`))}`).join('')}` });
  map.push(['r/', null]);
  out['404.html'] = page({ url: '404.html', up: new URL(BASE).pathname, title: 'الصفحة غير موجودة', desc: 'هذا الرابط لا يقود إلى صفحة.', open: 'home', type: 'website', trail: [home, ['غير موجودة', '404.html']], data: { '@type': 'WebPage', name: 'الصفحة غير موجودة' },
    body: `<h1>هذه الصفحة غير موجودة</h1><p class="lead">قد يكون الرابط ناقصًا أو قديمًا. ابدأ من <a href="${new URL(BASE).pathname}">الرئيسية</a> أو من <a href="${new URL(BASE).pathname}r/">فهرس الصفحات</a>.</p>` }).replace('<link rel="canonical"', '<meta name="robots" content="noindex"><link rel="canonical"');
  out['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${map.map(([u, d]) => `<url><loc>${BASE + u}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
  out['robots.txt'] = `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`;
  return out;
}
export function writePages() {
  const all = pages(), dir = new URL('r/', root); mkdirSync(dir, { recursive: true });
  for (const f of readdirSync(dir)) if (f !== 'index.html' && !Object.hasOwn(all, `r/${f}/index.html`)) rmSync(new URL(f, dir), { recursive: true });
  for (const [f, v] of Object.entries(all)) { const u = new URL(f, root); mkdirSync(new URL('./', u), { recursive: true }); if (!existsSync(u) || readFileSync(u, 'utf8') !== v) writeFileSync(u, v); }
}
