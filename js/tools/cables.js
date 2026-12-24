// دليل الكابلات: الأنواع بمجسماتها، والتمديد، والترميز، والتصنيف، والعزل.
import { $, $$, choice, esc, icon, make, rich } from '../ui.js';
import { pageHead, tabBody, tabNav } from '../pages/parts.js';
import { realBox } from '../visuals/real.js';
import { AWG, CLASSES, CODES, GROUP, HEAT, LAYER, LETTERS, MATS, SRC, TYPES, WAYS, carry, state } from './cables-data.js';

const lk = t => rich(t).replace(/#(topic-[\w-]+)\|([^#]+)#/g, '<a href="#$1">$2</a>');
const qa = l => `<div class="qa">${l.map(([q, a]) => `<details><summary><b>${esc(q)}</b></summary>${a}</details>`).join('')}</div>`;
const facts = l => `<dl class="cbf">${l.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${lk(b)}</dd></div>`).join('')}</dl>`;
const table = ([h, ...r]) => `<div class="scroll"><table class="cmp"><thead><tr>${h.map(x => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${r.map(([a, ...b]) => `<tr><th scope="row"><bdi>${esc(a)}</bdi></th>${b.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
/** طبقات الكابل بترتيبها من الداخل إلى الخارج. */
export const layers = x => [x.al ? 'al' : 'cu', ...(x.semi ? ['semi'] : []), ...(x.mica ? ['mica'] : []), ...(x.bare ? [] : ['ins']), ...x.coat.map(c => c[0])].filter((k, i, a) => a.indexOf(k) === i);

const types = () => {
  const el = make(`<div><p>الكابل موصل داخل عزل، وقد تأتي فوقه طبقات تحميه. اختر نوعًا لترى طبقاته ثري دي وأين يُستعمل.</p>${GROUP.map((g, k) => `<h2>${g}</h2><div class="ctls">${TYPES.filter(x => x.g === k).map(x => `<a class="ctl" href="#cables-${x.id}"><img src="img/real/cb-${x.id}.webp" alt="" width="320" height="220" loading="lazy"><b>${esc(x.t)}</b><small><bdi>${esc(x.code)}</bdi>، ${esc(x.use.split(/[.،]/)[0])}</small></a>`).join('')}</div>`).join('')}</div>`);
  return el;
};

/** رسم مقطع لكل طريقة تمديد. */
const draw = id => {
  const c = (x, y, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" class="cbk"/><circle cx="${x - r / 2.4}" cy="${y}" r="${r / 3}" class="cbc"/><circle cx="${x + r / 2.4}" cy="${y}" r="${r / 3}" class="cbc"/>`, brick = '<path class="cbw" d="M20 20H120V150H20zM20 52H120M20 85H120M20 118H120M70 20V52M45 52V85M95 52V85M70 85V118M45 118V150M95 118V150"/>';
  const soil = '<path class="cbs" d="M10 40H310V150H10z"/><path class="cbg" d="M10 40H310"/>';
  const air = '<path class="cba" d="M196 140q-10 -16 0 -30t0 -30M232 140q-10 -16 0 -30t0 -30"/>';
  return `<svg class="cbd" viewBox="0 0 320 160" role="img" aria-label="${esc(WAYS.find(w => w.id === id).t)}">${{
    A1: `${brick}<path class="cbi" d="M120 20H210V150H120z"/><path class="cbz" d="M128 30l16 14l-16 14l16 14l-16 14l16 14l-16 14l16 14M202 30l-16 14l16 14l-16 14l16 14l-16 14l16 14l-16 14"/><circle class="cbp" cx="165" cy="85" r="18"/>${c(165, 85)}<path class="cbw" d="M210 20h10v130h-10z"/>`,
    B1: `${brick}<circle class="cbp" cx="139" cy="85" r="18"/>${c(139, 85)}${air}`, C: `${brick}<path class="cbm" d="M120 74h12a11 11 0 0 1 0 22h-12"/>${c(131, 85)}${air}`,
    E: `<path class="cbm" d="M60 118V96M60 118H100M112 118H152M164 118H204M216 118H256M256 118V96"/>${c(106, 106, 11)}${c(186, 106, 11)}<path class="cba" d="M106 150v-26M186 150v-26M106 88q-10 -16 0 -30M186 88q-10 -16 0 -30"/>`,
    D1: `${soil}<circle class="cbp" cx="160" cy="118" r="20"/>${c(160, 118, 10)}<path class="cbt" d="M110 72H210"/>`, D2: `${soil}<path class="cbn" d="M110 96H210V146H110z"/>${c(160, 122, 11)}<path class="cbt" d="M110 72H210"/><path class="cbm" d="M122 96H198"/>`,
  }[id]}</svg>`;
};
const lay = () => {
  const st = { w: 'B1', h: 0, n: 1 }, el = make(`<div><p>السلك نفسه يحمل تيارًا مختلفًا بحسب مكانه، لأن الذي يحدد حمله هو كيف تخرج حرارته. جرّب:</p><div class="cbx sheet"><div class="cbpic"></div><div><div class="ctrls"></div><div class="cbars" aria-live="polite"></div><p class="hint">سلك نحاس 2.5 مم² بعزل PVC وسلكين يحملان التيار. الأرقام للمقارنة. للتصميم ارجع إلى جدول المواصفة أو <a href="#topic-cable-size">اختيار المقطع</a>.</p></div></div></div>`);
  const paint = () => {
    const w = WAYS.find(x => x.id === st.w), s = w.soil ? HEAT.soil : HEAT.air, deg = Object.keys(s)[st.h];
    $('.cbpic', el).innerHTML = `${draw(w.id)}<h3>${esc(w.t)} <bdi>(${w.id})</bdi></h3><p>${rich(w.d)}</p><p class="keep">${w.soil ? 'حرارة التربة' : 'حرارة الهواء'} ${deg} درجة، ${['', 'دائرة واحدة', 'دائرتان متجاورتان', 'ثلاث دوائر متجاورة'][st.n]}: يحمل نحو <b>${carry(w, st.h, st.n).toFixed(0)} أمبير</b>.</p>`;
    $('.cbars', el).innerHTML = WAYS.map(x => { const a = carry(x, st.h, st.n); return `<button type="button" data-w="${x.id}" aria-pressed="${x.id === st.w}"><bdi>${x.id}</bdi><i style="width:${a * 2}%"></i><b>${a.toFixed(0)} A</b></button>`; }).join('');
    $$('.cbars button', el).forEach(b => b.addEventListener('click', () => { st.w = b.dataset.w; paint(); $(`[data-w="${st.w}"]`, el).focus({ preventScroll: true }); }));
  };
  $('.ctrls', el).append(choice('حرارة المكان', [['0', 'معتدل'], ['1', 'حار'], ['2', 'حار جدًا']], '0', v => { st.h = +v; paint(); }), choice('الدوائر المتجاورة', [['1', 'واحدة'], ['2', 'اثنتان'], ['3', 'ثلاث']], '1', v => { st.n = +v; paint(); }));
  paint();
  el.append(make(`<div>${qa([
    ['داخل المواسير', '<ol><li>لا تملأ الماسورة أكثر من 40% من فراغها تقريبًا، ليخرج الحر ويسهل السحب.</li><li>ضع علبة سحب بعد كل انحناءين أو ثلاثة.</li><li>اسحب أسلاك الدائرة كلها معًا في ماسورة واحدة: الحي والتعادل والأرضي. فصلها في مواسير حديد يسخن الحديد.</li><li>لا وصلات داخل الماسورة، بل في العلب فقط.</li></ol>'],
    ['الدفن في التراب', '<ol><li>العمق الشائع 60 سم أو أكثر، ويزيد تحت طريق السيارات. الكود المحلي هو الحكم.</li><li>طبقة رمل ناعم تحت الكابل وفوقه، فلا يجرحه حجر.</li><li>بلاط أو ألواح حماية فوقه، ثم شريط تحذير أعلى منها، فيراه من يحفر قبل أن يصل إليه.</li><li>سجّل مساره على مخطط وضع علامات فوق الأرض.</li></ol>'],
    ['على الحوامل والسلالم', '<ol><li>رتّب الكابلات طبقة واحدة، فالكومة تسخن في وسطها.</li><li>ثبّتها على مسافات منتظمة، وأقرب في المسار الرأسي.</li><li>افصل كابلات القدرة عن الإشارة بمسافة أو حاجز معدني.</li><li>صل الحامل المعدني بالأرضي على طوله.</li><li>سُد فتحات الجدران والأرضيات بمادة تقاوم الحريق.</li></ol>'],
    ['نصف قطر الانحناء', '<p>الثني الشديد يشقق العزل. القاعدة: نصف القطر لا يقل عن عدد من أضعاف قطر الكابل، نحو 8 أضعاف لغير المسلح و12 للمسلح في مواصفات كثيرة. رقم الصانع يسبق هذه القاعدة. مثال: كابل مسلح قطره 30 مم لا يُثنى بأقل من 36 سم.</p>'],
    ['السحب', '<p>شد من الموصل بمقبض سحب، لا من الغلاف. استعمل بكرات عند الزوايا ومادة تزليق. لا تسحب كابل PVC في برد شديد لأنه يتشقق.</p>'],
    ['بعد التمديد', '<p>افحص استمرارية كل سلك، ثم <a href="#topic-insulation-tester">مقاومة العزل</a> قبل وصل الأجهزة، ثم سجّل القراءة لتقارن بها بعد سنوات.</p>'],
  ])}<aside class="safety">${icon('safety')}<div><h3>عمل فني مرخص</h3><p>هذا شرح لتفهم وتراقب. التمديد والوصل والفحص تحتاج فنيًا مرخصًا والتيار مفصولًا.</p></div></aside></div>`));
  return el;
};

const code = () => {
  let at = 0, pick = 0; const el = make(`<div><p>الكتابة على غلاف الكابل تُقرأ من الداخل إلى الخارج. اختر مثالًا، ثم المس أي جزء منه.</p><div class="chipsx" role="group" aria-label="أمثلة"></div><div class="cbcode sheet"><div class="cbseg" dir="ltr"></div><ol></ol></div></div>`);
  const paint = () => {
    const [, , seg] = CODES[at]; $('.chipsx', el).innerHTML = CODES.map(([, n], i) => `<button type="button" data-i="${i}" aria-pressed="${i === at}">${esc(n)}</button>`).join('');
    $('.cbseg', el).innerHTML = seg.map(([s], i) => `<button type="button" data-s="${i}" aria-pressed="${i === pick}">${esc(s)}</button>`).join('');
    $('ol', el).innerHTML = seg.map(([s, m], i) => `<li${i === pick ? ' class="on"' : ''}><bdi>${esc(s)}</bdi><span>${rich(m)}</span></li>`).join('');
  };
  el.addEventListener('click', e => { const b = e.target.closest('[data-i],[data-s]'); if (!b) return; const q = b.dataset.i ? `[data-i="${at = +b.dataset.i}"]` : `[data-s="${pick = +b.dataset.s}"]`; if (b.dataset.i) pick = 0; paint(); $(q, el).focus({ preventScroll: true }); });
  paint();
  el.append(make(`<div>${qa([
    ['جدول الحروف', `<p>الحرف نفسه يختلف معناه بين النظامين، فانظر أولًا إلى أول حرف: H أوروبي موحد، وN ألماني.</p>${table(LETTERS)}`],
    ['ألوان الأسلاك', `<ul class="cbcol">${[['#7a4a2a', 'بني', 'الطور الأول L1، أو الحي في الدائرة العادية'], ['#23272e', 'أسود', 'الطور الثاني L2'], ['#8d949c', 'رمادي', 'الطور الثالث L3'], ['#2f6fd0', 'أزرق', 'التعادل N'], ['linear-gradient(135deg,#3f9b46 50%,#e6c52f 50%)', 'أصفر وأخضر', 'الأرضي PE، ولا يُستعمل لغيره أبدًا']].map(([c, n, t]) => `<li><i style="background:${c}"></i><b>${n}</b><span>${t}</span></li>`).join('')}</ul><p>هذه ألوان IEC. في مبانٍ أقدم قد تجد أحمر وأصفر وأزرق للأطوار وأسود للتعادل. لذلك يُقاس السلك ولا يُوثق بلونه.</p>`],
    ['بقية ما يُطبع على الغلاف', '<ul><li>اسم الصانع وبلده وسنة الصنع.</li><li>رقم المواصفة، مثل IEC 60502-1.</li><li>علامة المتر، فتعرف كم بقي في البكرة.</li><li>علامة الجهة الفاحصة، مثل VDE أو BASEC.</li></ul><p>كابل بلا كتابة على غلافه لا تشتره.</p>'],
    ['المقاس الأمريكي AWG', `<p>كلما صغر الرقم كبر السلك. لبقية المقاسات افتح <a href="#calc-awg">محوّل AWG</a>.</p>${table([['AWG', 'مم²'], ...AWG])}`],
  ])}</div>`));
  return el;
};

const cls = () => make(`<div><p>للكابل الواحد خمس صفات منفصلة. حين تطلبه اذكرها كلها: جهده، ومرونته، وسلوكه في الحريق، وحمايته، ووظيفته.</p>${CLASSES.map(([t, l]) => `<h2>${esc(t)}</h2>${facts(l)}`).join('')}</div>`);

const ins = () => {
  let T = 70; const el = make(`<div><p>العزل الجيد يمنع التيار، ويتحمل حرارة السلك سنين. ارفع حرارة السلك وانظر أي مادة تبقى سليمة.</p><div class="cbx1 sheet"><label for="cbT">حرارة الموصل <output></output></label><input id="cbT" type="range" min="30" max="400" step="10" value="70"><div class="cbmat" aria-live="polite"></div></div></div>`);
  const paint = () => { $('output', el).textContent = `${T}°`; $('.cbmat', el).innerHTML = MATS.map(m => { const [k, s] = state(m, T); return `<div class="${k}"><b>${m.t}</b><span>${icon(k === 'ok' ? 'check' : k === 'warn' ? 'safety' : 'x')}${s}</span></div>`; }).join(''); };
  $('input', el).addEventListener('input', e => { T = +e.target.value; paint(); }); paint();
  el.append(make(`<div>${table([['المادة', 'تشغيل دائم', 'لحظة القصر'], ...MATS.map(m => [m.t, `${m.on}°`, `${m.sc}°`])])}<p class="hint">لحظة القصر خمس ثوانٍ على الأكثر، حتى يفصل القاطع. وهذه أرقام شائعة، ورقم الصانع يسبقها.</p>${MATS.map(m => `<h2>${esc(m.t)}</h2>${facts([['ميزته', m.plus], ['عيبه', m.minus], ['أين تجده', m.use]])}`).join('')}
    <h2>خصائص يُقاس بها العزل</h2>${facts([['مقاومة العزل', 'بالميغا أوم. كلما كبرت قل التسرب، وتقل مع الحرارة والرطوبة وطول الكابل. تجد القياس في #topic-insulation-tester|فاحص العازلية#.'], ['متانة العزل', 'كم كيلوفولت يتحمل كل مليمتر قبل أن يثقبه الجهد.'], ['ثابت العزل', 'كم يخزن من شحنة. في XLPE نحو 2.3 وفي PVC أعلى، ولذلك يناسب XLPE الجهد العالي.'], ['الفقد', 'جزء من الطاقة يصير حرارة داخل العزل نفسه. يهم في الجهد العالي فقط.'], ['العمر', 'الحرارة الزائدة تقصّره كثيرًا: قاعدة شائعة تقول إن كل عشر درجات فوق الحد تنقصه إلى النصف تقريبًا.']])}</div>`));
  return el;
};
const TABS = { '': ['الأنواع', types], lay: ['طرق التمديد', lay], code: ['الترميز', code], class: ['التصنيف', cls], ins: ['العزل', ins] };
const refs = `<details class="refs"><summary>المراجع</summary><ul>${SRC.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener"><bdi>${n}</bdi></a></li>`).join('')}</ul></details>`;
const T0 = 'دليل الكابلات', path = [['#tools', 'الأدوات']];

export default async function (tab = '') {
  const at = TYPES.findIndex(x => x.id === tab), x = TYPES[at];
  if (x) {
    const nx = TYPES[at + 1], el = make(`<div>${pageHead({ path: [...path, ['#cables', T0]], title: x.t, desc: x.use })}<section><div class="wrap cbt1"><div class="l3d"></div><div>${facts([['الرمز', x.code], ['الجهد', x.v], ['حرارة الموصل', x.temp], ['متى لا يصلح', x.no]])}</div><div><h2>طبقاته من الداخل إلى الخارج</h2><ol class="why">${layers(x).map(k => `<li><span><b>${LAYER[k][0]}:</b> ${rich(LAYER[k][1])}</span></li>`).join('')}</ol></div><p class="pnext"><a class="btn quiet" href="#cables">كل الأنواع</a>${nx ? `<a class="btn" href="#cables-${nx.id}">التالي: ${esc(nx.t)}</a>` : ''}</p>${refs}</div></section></div>`);
    $('.l3d', el).replaceWith(realBox('cb-' + x.id, 'الكابل ثري دي')); return { el, title: x.t };
  }
  if (tab !== 'all' && !Object.hasOwn(TABS, tab)) tab = '';
  const el = make(`<div>${pageHead({ path, title: T0 })}<section><div class="wrap safe smartx cables">${tabNav('أقسام دليل الكابلات', 'cables', Object.entries(TABS).map(([k, v]) => [k, v[0]]), tab)}<div class="host"></div>${refs}</div></section></div>`);
  $('.host', el).append(...tabBody(TABS, tab));
  return { el, title: tab ? `${T0}: ${TABS[tab]?.[0] ?? 'الكل'}` : T0 };
}
