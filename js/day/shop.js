// ورشة سعد ومحل الأدوات: الهدف القريب، وما يُشترى، وتجميع لوحات صغيرة بطلب من أهل الحي. الحكم من الأرقام، لا من إجابة محفوظة.
/** أهداف سعد بترتيبها: ‏at أين يحققها، وdone ما يتغير. */
export const GOALS = [
  { id: 'meter', cost: 40, at: 'shop', he: 1, name: 'مقياس رقمي', buy: 'اشترِ مقياسًا رقميًا', done: 'تفحص به اللوحات قبل تسليمها.' },
  { id: 'bench', cost: 60, at: 'bench', name: 'طاولة تجميع', buy: 'جهّز طاولة الورشة', done: 'صارت لك ورشة صغيرة تجمع فيها اللوحات.' },
  { id: 'crimp', cost: 90, at: 'shop', name: 'كماشة كبس الأطراف', buy: 'اشترِ كماشة كبس الأطراف', done: 'أطراف الأسلاك تثبت أفضل، وصرت تأخذ لوحات من ثلاث دوائر.' },
  { id: 'sign', cost: 200, at: 'bench', name: 'لافتة «ورشة سعد»', buy: 'علّق لافتة ورشتك', done: 'صار الحي كله يعرف ورشتك، وزادت الطلبات إلى ثلاثة في اليوم.' },
  { id: 'rack', cost: 400, at: 'bench', he: 1, name: 'رف اللوحات الجاهزة', buy: 'ركّب رف اللوحات', done: 'صرت تأخذ لوحات البيوت من أربع دوائر.' },
];
export const has = (set, id) => !!set.own?.[id];
export const nextGoal = set => GOALS.find(g => !has(set, g.id)) || null;
/** أحجام القواطع المتوفرة على الطاولة، بالأمبير. */
export const SIZES = [6, 10, 16, 20, 25, 32];
/** دوائر الطلبات: ‏[الاسم، تيار الأحمال، ما يحتمله كابلها]. التيار من القدرة على 230 فولت. */
export const LINES = { light: ['الإنارة', 2, 14], socket: ['المقابس', 10, 19], fridge: ['ثلاجة العرض', 5, 19], ac: ['المكيف', 13, 19], heater: ['سخان الماء', 15, 26], big: ['مكيف الصالة', 20, 26], oven: ['الفرن الكهربائي', 25, 34] };
/** الطلبات: ‏[صاحبها، المكان، الدوائر]. تكبر مع الورشة. */
export const ORDERS = [
  ['حارس الحديقة', 'غرفة الحارس', ['light', 'socket']], ['صاحب البقالة', 'مخزن البقالة', ['light', 'fridge']], ['أم ليلى', 'غرفة الحديقة', ['light', 'heater']], ['مركز التدريب', 'لوحة للتدريب', ['socket', 'ac']],
  ['صاحب البقالة', 'البقالة', ['light', 'fridge', 'ac']], ['أبو ناصر', 'غرفة الخدمات في العمارة', ['light', 'socket', 'heater']], ['مركز التدريب', 'قاعة الدرس', ['light', 'socket', 'big']],
  ['أم يوسف', 'المطبخ الجديد', ['light', 'socket', 'heater', 'oven']], ['أبو ناصر', 'شقة في العمارة', ['light', 'socket', 'big', 'oven']],
];
/** القاطع المناسب: لا يقل عن تيار الأحمال، ولا يزيد على ما يحتمله الكابل. */
export const fits = (line, size) => size < LINES[line][1] ? 'small' : size > LINES[line][2] ? 'big' : 'ok';
export const WHY = { small: 'أصغر من تيار الأحمال، فسيفصل وهي تعمل عملًا عاديًا.', big: 'أكبر مما يحتمله الكابل، فقد يسخن الكابل ويتلف قبل أن يفصل القاطع.' };
export const perDay = set => has(set, 'sign') ? 3 : 2;
// يوم سُجّل لا يعود بإرجاع ساعة الجهاز
const today = () => new Date().toDateString(), log = set => Date.parse(set.shop?.day) >= Date.parse(today()) ? set.shop : { day: today(), n: 0, all: set.shop?.all || 0 };
export const left = set => has(set, 'bench') && has(set, 'meter') ? Math.max(0, perDay(set) - log(set).n) : 0;
/** الطلب التالي: يدور على الطلبات التي تناسب حجم الورشة، فلا يتكرر مرتين متتاليتين. */
export const order = set => { const max = has(set, 'rack') ? 4 : has(set, 'crimp') ? 3 : 2, L = ORDERS.filter(o => o[2].length <= max).sort((a, b) => b[2].length - a[2].length), [who, place, lines] = L[(log(set).all || 0) % L.length]; return { who, place, lines, pay: 20 + 12 * lines.length, parts: 5 + 3 * lines.length }; };
/** أجر اللوحة: يُخصم ثمن القطع، وكل قاطع اختير خطأ يفسد قطعة ثمنها 3. ولا يخسر سعد من جيبه. */
export const net = (o, bad) => Math.max(5, o.pay - o.parts - 3 * bad);
/** ما تقوله لوحة «الهدف القريب»: النص، والتقدم من 0 إلى 1، والمكان إن أمكن تحقيقه الآن. */
export function aim(set) {
  const g = nextGoal(set), c = +set.coins || 0, n = left(set);
  if (!g) return n ? { text: `عندك ${n === 1 ? 'طلب واحد' : n === 2 ? 'طلبان' : `${n} طلبات`} في الورشة.`, k: 1, at: 'bench' } : { text: 'ورشتك جاهزة. انتظر طلبات الغد أو اتصال الجيران.', k: 1 };
  if (c >= g.cost) return { text: `${g.buy} بـ${g.cost} عملة. ${g.he ? 'ثمنه' : 'ثمنها'} معك.`, k: 1, at: g.at };
  return { text: `${g.buy}: بقي ${g.cost - c} عملة. ${n ? 'اصنع لوحة في ورشتك.' : 'أصلح عطلًا لجار، أو افرز الخردة.'}`, k: c / g.cost, at: n ? 'bench' : undefined };
}
/** رسم اللوحة وهي تكتمل: قاطع التسرب ثم قاطع كل دائرة. */
export const draw = (o, rcd, got, now = -1) => { const W = 84 + o.lines.length * 62; return `<svg class="dyboard" viewBox="0 0 ${W} 112" role="img" aria-label="اللوحة: ${got.filter(Boolean).length} من ${o.lines.length} قواطع"><rect x="1" y="1" width="${W - 2}" height="110" rx="9" fill="#eef2f5" stroke="#9fb0c0" stroke-width="2"/><rect x="8" y="46" width="${W - 16}" height="9" fill="#b4bfc9"/>${rcd ? `<g><rect x="14" y="22" width="54" height="62" rx="4" fill="#fff" stroke="#7a8896" stroke-width="1.500"/><rect x="33" y="40" width="16" height="22" rx="3" fill="#2f6fc4"/><text x="41" y="78" font-size="11" direction="ltr">30 mA</text></g>` : '<rect x="14" y="22" width="54" height="62" rx="4" fill="none" stroke="#9fb0c0" stroke-dasharray="4 4"/>'}${o.lines.map((l, i) => { const x = 82 + i * 62; return `<g>${got[i] ? `<rect x="${x}" y="22" width="40" height="62" rx="4" fill="#fff" stroke="#7a8896" stroke-width="1.500"/><rect x="${x + 13}" y="38" width="14" height="22" rx="3" fill="#22282e"/><text x="${x + 20}" y="77" font-size="13" direction="ltr">C${got[i]}</text>` : `<rect x="${x}" y="22" width="40" height="62" rx="4" fill="${i === now ? '#fff3d6' : 'none'}" stroke="${i === now ? '#ff8a1e' : '#9fb0c0'}" stroke-width="${i === now ? 2.5 : 1}" stroke-dasharray="4 4"/>`}<text x="${x + 20}" y="102" font-size="11">${LINES[l][0].split(' ').at(-1)}</text></g>`; }).join('')}</svg>`; };
/** شراء هدف من المحل أو من الطاولة. */
export function buy(G, g, then) { G.set.own = { ...G.set.own, [g.id]: Date.now() }; G.earn(-g.cost, g.name); G.sfx('done'); G.changed(); G.open(`<h2>${g.name}</h2><p>${g.done}</p>`, [['رائع', G.shut], ...then ? [['انظر إلى الطلبات', then]] : []]); }
/** محل الأدوات: يبيع ما تحتاجه ورشتك. */
export function store(G) {
  const L = GOALS.filter(g => g.at === 'shop'), c = +G.set.coins || 0, g = L.find(g => !has(G.set, g.id)), next = nextGoal(G.set), ok = g && g === next && c >= g.cost;
  G.open(`<h2>محل الأدوات الكهربائية</h2><dl>${L.map(o => `<div><dt>${o.name}</dt><dd>${has(G.set, o.id) ? 'عندك' : G.coins(o.cost)}</dd></div>`).join('')}<div><dt>رصيدك</dt><dd>${G.coins(c)}</dd></div></dl><p>${!g ? 'عندك كل ما نبيعه الآن.' : g !== next ? `«${g.name}» تحتاجها بعد أن تنجز هذا: ${next.buy}.` : ok ? g.done : `ينقصك ${g.cost - c} عملة. أصلح عطلًا لجار، أو افرز الخردة في كراجك.`}</p>`, [...ok ? [[`${g.buy} بـ${g.cost}`, () => buy(G, g)]] : [], ['إغلاق', G.shut]]);
}
/** طاولة الورشة: تجهيزها أولًا، ثم الطلبات. */
export function workshop(G) {
  const g = nextGoal(G.set), c = +G.set.coins || 0, up = g?.at === 'bench', can = up && c >= g.cost, n = left(G.set), acts = [];
  if (can) acts.push([`${g.buy} بـ${g.cost}`, () => buy(G, g, left(G.set) || g.id === 'bench' ? () => workshop(G) : null)]);
  if (n) acts.push(['ابدأ لوحة جديدة', () => build(G)]); acts.push(['إغلاق', G.shut]);
  G.open(`<h2>${has(G.set, 'sign') ? 'ورشة سعد' : 'طاولة العمل'}</h2><p>${!has(G.set, 'meter') ? 'هنا ستبدأ ورشتك. تحتاج أولًا إلى مقياس رقمي من محل الأدوات.' : !has(G.set, 'bench') ? 'المقياس معك. جهّز الطاولة، ثم اجمع عليها لوحات صغيرة لأهل الحي وبِعها.' : n ? `طلبات اليوم الباقية: ${n}. لوحاتك التي سلّمتها: ${G.set.shop?.all || 0}.` : `سلّمت كل طلبات اليوم، ومجموع لوحاتك ${G.set.shop?.all || 0}. عد غدًا لطلبات جديدة.`}</p>${up ? `<dl><div><dt>${g.name}</dt><dd>${G.coins(g.cost)}</dd></div><div><dt>رصيدك</dt><dd>${G.coins(c)}</dd></div></dl>${can ? '' : `<p>ينقصك ${g.cost - c} عملة.</p>`}` : ''}`, acts);
}
/** تجميع لوحة: قاطع التسرب، ثم قاطع لكل دائرة، ثم الفحص قبل التسليم. */
function build(G) {
  const o = order(G.set), got = [], bad = new Set(), short = Math.random() < 0.5 ? Math.floor(Math.random() * o.lines.length) : -1; let rcd = false, wrong = 0, delivered = false;
  const step = (title, text, acts, now) => G.open(`<h2>${title}</h2>${draw(o, rcd, got, now)}${text}`, acts, 'build');
  const start = () => step(`لوحة ${o.place}`, `<p>الطلب من ${o.who}. الأجر ${G.coins(o.pay)}، وثمن القطع ${G.coins(o.parts)}.</p><p><b>القاعدة:</b> القاطع لا يقل عن تيار الأحمال، ولا يزيد على ما يحتمله الكابل.</p>`, [['ابدأ', () => guard()], ['ليس الآن', G.shut]]);
  const guard = (say = '') => step('قاطع التسرب', `<p>${say || 'يفصل الكهرباء إن تسرّب التيار إلى جسم إنسان أو إلى الأرض. أي حساسية تختار لحماية الناس؟'}</p>`, [['30 ملي أمبير', () => { rcd = true; G.sfx('breaker'); line(0); }], ['300 ملي أمبير', () => { wrong++; G.sfx('dull'); guard('300 ملي أمبير تقلل خطر الحريق، لكنها لا تكفي لحماية الإنسان من الصعق. اختر الحساسية الأعلى.'); }]]);
  const line = (i, say = '') => { if (i >= o.lines.length) { test(); return; } const id = o.lines[i], [n, load, cap] = LINES[id]; step(`دائرة ${n}`, `<dl><div><dt>تيار الأحمال</dt><dd>${load} أمبير</dd></div><div><dt>يحتمل الكابل</dt><dd>${cap} أمبير</dd></div></dl><p>${say || 'اختر القاطع المناسب.'}</p>`, SIZES.map(z => [`${z} أمبير`, () => { const r = fits(id, z); if (r === 'ok') { got[i] = z; G.sfx('breaker'); line(i + 1); } else { if (!bad.has(id + z)) { bad.add(id + z); wrong++; } G.sfx('dull'); line(i, `${z} أمبير ${WHY[r]}`); } }]), i); };
  const test = (say = '') => step('الفحص قبل التسليم', `<p>${say || 'لا كهرباء في اللوحة، ولا أحمال موصولة بها. قِس المقاومة بين السلك الحامل والسلك المحايد في كل دائرة. والفحص الحقيقي يشمل أيضًا فحص العزل واتصال التأريض وزر اختبار قاطع التسرب.'}</p><dl>${o.lines.map((l, i) => `<div><dt>${LINES[l][0]}</dt><dd dir="${i === short && !test.fixed ? 'ltr' : 'rtl'}">${i === short && !test.fixed ? '0.2 Ω' : 'لا توصيل'}</dd></div>`).join('')}</dl>`, [['سليمة، سلّمها', () => { if (short >= 0 && !test.fixed) { wrong++; G.sfx('dull'); test('ليست سليمة. في إحدى الدوائر القراءة قريبة من الصفر، أي أن السلكين متلامسان. لو وصلتها بالكهرباء لحدث قصر.'); } else finish(); }], ['فيها تلامس، أصلحها', () => { if (short >= 0 && !test.fixed) { test.fixed = true; G.sfx('lid'); test('وجدتَ شعيرة نحاس خرجت من طرفها ولمست السلك الآخر. كبستَها في مكانها، ثم أعدت القياس.'); } else { wrong++; G.sfx('dull'); test('القراءة «لا توصيل» في كل الدوائر، وهذا هو الصحيح والأحمال مفصولة. لا يوجد تلامس.'); } }]]);
  const finish = () => { const s = log(G.set), pay = net(o, wrong); if (delivered || !left(G.set)) return; delivered = true; G.set.shop = { day: s.day, n: s.n + 1, all: (s.all || 0) + 1 }; G.earn(pay, `لوحة ${o.place}`); G.sfx('done'); G.changed(); G.open(`<h2>سلّمتَ اللوحة</h2>${draw(o, true, got)}<dl><div><dt>الأجر</dt><dd>${G.coins(o.pay)}</dd></div><div><dt>ثمن القطع</dt><dd>-${o.parts}</dd></div>${wrong ? `<div><dt>قطع أفسدتها الأخطاء</dt><dd>-${o.pay - o.parts - pay}</dd></div>` : ''}<div><dt>ربحك</dt><dd>${G.coins(pay)}</dd></div></dl><p>${wrong ? 'راجع القاعدة قبل كل قاطع، فيزيد ربحك.' : 'اخترتَ كل قاطع صحيحًا من أول مرة.'}</p>`, [...left(G.set) ? [['لوحة أخرى', () => build(G)]] : [], ['يكفي الآن', G.shut]], 'build'); };
  start();
}
