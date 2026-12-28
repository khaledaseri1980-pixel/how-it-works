// العب وتعلّم: ألعاب توصيل بعين اللاعب. المراحل في games/levels.js وmore.js وsignal.js وhunt.js وboard.js وcontrol.js وoverload.js وtwoplace.js وsequence.js وtimed.js وsensors.js وalternate.js وreverse.js وshuttle.js وextension.js، والأحكام في games/rules.js.
import { $, esc, icon, loop, make, onLeave } from '../ui.js';
import { pageHead } from './parts.js';
import { store } from '../store.js';
import { isOff, isOwner } from '../live.js';
import { drone, mute, play } from '../games/sound.js';

const GROUPS = [
  ['الإضاءة والمفاتيح', [['switch', 'المفتاح واللمبة', 'تتبّع الكهرباء من المصدر، ووصّل المفتاح ثم اللمبة حتى تكتمل الدائرة.', 'mcb'], ['double', 'المفتاح المزدوج', 'مفتاح واحد بزرّين: وصّله ليشغّل كل زر لمبة وحدها.', 'double'], ['dimmer', 'الديمر', 'وصّل ضابط الإضاءة، ولفّه، ثم جرّب لمبة لا تناسبه.', 'dimmer'], ['stairs', 'طرف سلم', 'لمبة الدرج من مكانين: وصّل المفتاح السفلي ثم العلوي بسلكي الوصل.', 'stairs'], ['middle', 'وسط سلم', 'ثلاثة أماكن للمبة واحدة: أضف مفتاح الوسط بين الطرفين.', 'middle'], ['pull', 'مفتاح السحب', 'مفتاح الحمام في السقف: وصّله باللمبة، ثم شدّ حبله.', 'pull']]],
  ['أنواع اللمبات', [['parallel', 'لمبات على التوازي', 'ثلاث لمبات لكل منها طريق. فك واحدة وشاهد البقية.', 'parallel'], ['series', 'لمبات على التوالي', 'ثلاث لمبات في طريق واحد: لماذا يخفت الضوء؟ وماذا لو فككت إحداها؟', 'series'], ['spot', 'سبوت لايت', 'سبوت GU10 في فتحة السقف: وصّله، وأدخل لمبته، وثبّته بنابضيه.', 'spot'], ['down', 'داون لايت', 'لوح LED بمحوّل: كهرباء البيت من جهة، والتيار المستمر من الأخرى.', 'down'], ['round', 'اللمبة الدائرية', 'لمبة سقف سطحية: شاهد داخلها، ووصّل أطرافها، وركّب غطاءها.', 'round'], ['tube', 'اللمبة الأنبوبية', 'أنبوب LED يُغذّى من طرف واحد. أي الحاملين يأخذ السلكين؟', 'tube'], ['chandelier', 'النجفة', 'خمس لمبات في مجموعتين بمفتاح مزدوج.', 'chand'], ['strip', 'شريط LED', 'محوّل 12 فولت: ما يدخله من البيت، وما يخرج إلى الشريط.', 'strip']]],
  ['المقابس والفيش', [['socket', 'المقبس', 'في الغرفة نفسها: وصّل أسلاك المقبس الثلاثة، واضبطه، ثم افحصه.', 'house'], ['twin', 'المقبس المزدوج', 'مقبسان في لوح واحد: ثلاثة أسلاك تغذيهما معًا.', 'twin'], ['chain', 'عدة مقابس', 'ثلاثة مقابس على قاطع واحد: من المقبس الأول إلى التالي.', 'chain'], ['plug', 'الفيش', 'وصّل الفيش من الداخل، ثم أدخله في المقبس ليعمل المصباح.', 'shock'], ['extension', 'اصنع توصيلة', 'من الكيبل إلى الفيش: ثلاثة مقابس على التوازي، ثم افحصها وجرّب حملًا زائدًا.', 'chain'], ['usb', 'مقبس USB', 'مقبس بمنفذي شحن: وصّله، وافحصه، واشحن الجوال.', 'usb'], ['heavy', 'مقبس الأحمال العالية', 'فرن بتيار كبير: قاطع وحده وسلك غليظ. وماذا لو لم يكن كذلك؟', 'heavy']]],
  ['أجهزة البيت', [['bell', 'الجرس', 'وصّل مفتاح الجرس خارج الباب بالجرس في السيب، ثم اضغطه.', 'bell'], ['fan', 'مروحة الشفط', 'مروحة حمام بمؤقت تبقى تدور بعد إطفاء اللمبة.', 'fan']]],
  ['الهاتف والتلفزيون والإنترنت', [['phone', 'مقبس الهاتف', 'خط من سلكين: وصّله، ثم اسمع النغمة والرنين.', 'phone'], ['tv', 'مقبس التلفزيون', 'كيبل الهوائي: جهّز طبقاته، وثبّت قلبه وشبكته.', 'tv'], ['lan', 'مقبس الإنترنت', 'أربعة أزواج ملونة: وزّعها، واكبسها، وافحصها.', 'lan']]],
  ['السلامة والأعطال', [['tripping', 'القاطع يفصل', 'أربعة أجهزة وقاطع يفصل كل مرة. حمل زائد، أم تماس، أم تسرب؟', 'mcb'], ['rescue', 'إنقاذ مصعوق', 'ماذا تفعل أولًا؟ افصل، واتصل، ثم اضغط على الصدر بالإيقاع الصحيح.', 'shock'], ['inspect', 'مفتش السلامة', 'ثلاث غرف فيها أحد عشر خطرًا. اكتشفها وأصلحها قبل أن تؤذي أحدًا.', 'house'], ['repair', 'أصلح الجهاز', 'غلاية ومكواة لا تعملان. قِس قطعة قطعة حتى تجد التالفة.', 'hunt'], ['smoke', 'كاشف الدخان', 'أين تضعه؟ وكيف تربط الكاشفات معًا فتوقظ النائم؟', 'house']]],
  ['أجهزة وحساسات', [['boiler', 'سخان الماء', 'وصّل مفتاحًا يقطع السلكين معًا، ثم السخان، واضبط حرارته.', 'house'], ['motion', 'حساس الحركة', 'لمبة تضيء حين تمر. وصّل الحساس، ثم اضبط الزمن والحساسية والضوء.', 'bulb'], ['dusk', 'إنارة تعمل عند الظلام', 'خلية ضوئية تضيء اللمبة في الغروب وتطفئها في الشروق. أين تضعها؟', 'bulb'], ['ceilfan', 'مروحة السقف', 'وصّل منظم السرعة والمروحة، ثم اكتشف لماذا تطن ولا تدور.', 'fan'], ['tank', 'خزان الماء بالعوامة', 'عوامة كهربائية تشغّل المضخة حين ينقص الماء وتوقفها حين يمتلئ.', 'motor']]],
  ['التحكم الذكي بالمنزل', [['smartlight', 'اللمبة الذكية', 'ركّب وحدة Wi-Fi مع المفتاح، ثم شغّل اللمبة من الجوال ومن المفتاح.', 'bulb'], ['smartplug', 'المقبس الذكي', 'اختر الجهاز المناسب، واربطه بالجوال، وجرّب انقطاع الشبكة.', 'house'], ['irblaster', 'الأشعة تحت الحمراء', 'ريموت واحد في الجوال للمكيف والتلفزيون. أين تضع الوحدة؟', 'signal'], ['curtain', 'الستارة الذكية', 'وصّل المحرك ووحدته، واضبط الحدّين، ثم افتحها من الجوال.', 'motor']]],
  ['الطاقة', [['solar', 'ألواح شمسية للبيت', 'وصّل الألواح والبطارية بالترتيب، ثم مرّ بليلة ويوم غائم.', 'bulb'], ['evcharge', 'شاحن السيارة', 'اختر القاطع والسلك والحماية لشاحن 32 أمبير، ثم اشحن.', 'house'], ['bill', 'وفّر الفاتورة', 'بيت يستهلك 780 كيلوواط ساعة. أنزله إلى 450 دون أن يتعب أهله.', 'hunt']]],
  ['تحديات', [['hunt', 'ابحث عن العطل', 'اللمبة لا تضيء، ولها أربعة أسباب. قِس حتى تجد السبب، ثم أصلحه.', 'hunt'], ['board', 'ركّب لوحة البيت', 'رئيسي وحماية تسرب وأربعة قواطع. اختر السلك والقاطع لكل دائرة.', 'board']]],
];
/** قسم التحكم: مراحل متتابعة على اللوحة نفسها. NEXT ما سيُضاف إليها. */
const CONTROL = [['لوحة واحدة تكبر معك', [['cbreaker', 'القاطع', 'شاهد داخله، وعلّقه على السكة، ووصّله. ثم جرّب القصر.', 'mcb'], ['contactor', 'الكونتاكتور', 'شاهد مغناطيسه يجذب، واختر ملفه، ووصّل A1 وA2.', 'contactor'], ['startstop', 'الإيقاف والتشغيل', 'ركّب الضاغطين على الباب، ووصّلهما، ودع الكونتاكتور يثبّت نفسه.', 'startstop'], ['lamps', 'لمبات البيان', 'أضف نقاطًا مساعدة، وركّب خضراء للتشغيل وحمراء للتوقف.', 'signal'], ['motor', 'محرك بكونتاكتور', 'وصّل دائرة القدرة إلى محرك ثلاثي الطور، وشغّله، واعكس دورانه.', 'motor'], ['overload', 'الأوفرلود', 'اضبط حارس المحرك على تياره، ووصّله، ثم زِد الحِمل وشاهده يفصل.', 'overload'], ['twoplace', 'التشغيل من مكانين', 'مكانان متجاوران على الباب: الإيقاف توالٍ والتشغيل توازٍ.', 'startstop'], ['manualseq', 'التتابع اليدوي', 'محركان: الثاني لا يعمل إلا والأول يعمل، بنقطة مساعدة من الكونتاكتور الأول.', 'motor'], ['autoseq', 'التتابع الآلي', 'ركّب مؤقتًا على وجه الكونتاكتور، فيعمل المحرك 2 بعد الأول بثوانٍ.', 'motor'], ['proximity', 'الحساس الحثي والسعوي', 'وصّل حساسين وريليهين على خط فرز يعرف المعدن من البلاستيك.', 'signal'], ['alternate', 'محركان يتناوبان', 'محركان بالدور: ريليه يحفظ أمر التشغيل، ومؤقتان يسلّمان الدور.', 'motor'], ['reverse', 'عكس دوران المحرك: مباشر', 'محرك واحد أمام وخلف: بدّل طورين، ووصّل القفل الكهربائي وقفل الضواغط.', 'motor'], ['shuttle', 'عكس دوران المحرك: بنهاية المشوار', 'عربة تذهب وترجع وحدها: مفتاح في كل طرف يعكس دوران المحرك.', 'motor']]]], NEXT = ['الريليه', 'تحكم بمؤقت', 'محركان: الثاني بعد الأول', 'تتابع بمؤقت', 'دائرة تتابع كاملة', 'محركان: تشغيل بالتتابع الآلي ثم إيقاف بالتتابع', 'محرك بسرعتين واتجاهين: تبديل السرعة يدويًا', 'محرك بسرعتين واتجاهين: تبديل السرعة بمؤقت'];
const SECTIONS = [['', 'داخل البيت', 'house', GROUPS], ['control', 'دوائر التحكم', 'board', CONTROL]], of = id => SECTIONS.find(s => s[3].some(q => q[1].some(x => x[0] === id)));

/** ألعاب المواقف: كل لعبة في ملفها، ولا يُحمّل إلا عند فتحها. */
const OWN = { ...Object.fromEntries(['smartlight', 'smartplug', 'irblaster', 'curtain'].map(k => [k, () => import('../games/smart.js').then(m => ({ default: m.SMART[k] }))])), ...Object.fromEntries(['ceilfan', 'tank', 'dusk'].map(k => [k, () => import('../games/auto.js').then(m => ({ default: m.AUTO[k] }))])), tripping: () => import('../games/tripping.js'), rescue: () => import('../games/rescue.js'), inspect: () => import('../games/inspect.js'), repair: () => import('../games/repair.js'), ...Object.fromEntries(['smoke', 'solar', 'evcharge', 'bill'].map(k => [k, () => import(`../games/${k}.js`)])), ...Object.fromEntries(['boiler', 'motion'].map(k => [k, () => import('../games/home.js').then(m => ({ default: m.HOME[k] }))])) };

/** [المعرّف، العنوان] لكل الألعاب، لصفحة الإحصائيات. */
export const TITLES = SECTIONS.flatMap(s => s[3].flatMap(q => q[1].map(x => [x[0], x[1]])));

/** يرتّب شرح المرحلة: عنوان الخطوة وحده، ثم كل جملة في سطر بنقطة. */
function tidy(el, t) {
  const rows = String(t).split('\n').filter(Boolean), head = rows.length > 1 && /^\d+ من \d+|[:؟]$|^الخلاصة/.test(rows[0]) ? rows.shift() : '';
  const bits = rows.flatMap(r => r.split(/(?<=[.؟!])\s+/)).filter(Boolean), line = (c, x) => { const n = document.createElement('span'); n.className = c; n.textContent = x; return n; };
  el.replaceChildren(...head ? [line('gph', head)] : [], ...bits.length > 1 ? bits.map(x => line('gpl1', x)) : [line('gpl0', bits[0] || '')]);
}
export default async function (id = '') {
  if (!isOwner()) return { el: make(`<div class="wrap wait"><h1>قسم قيد التطوير</h1><p>هذا القسم غير متاح حاليًا.</p><a class="btn" href="#home">العودة إلى الرئيسية</a></div>`), title: 'قيد التطوير' };
  const sec = of(id) || SECTIONS.find(s => s[0] === id) || SECTIONS[0], GAMES = sec[3].flatMap(q => q[1]), game = GAMES.find(x => x[0] === id);
  if (!game) {
    const el = make(`<div>${pageHead({ title: 'العب وتعلّم', desc: 'وصّل بيدك، وشاهد ماذا يحدث إن أخطأت، دون أي خطر.' })}<section><div class="wrap"><nav class="gsec" aria-label="أقسام الألعاب">${SECTIONS.map(s => `<a href="#games${s[0] && '-' + s[0]}"${s === sec ? ' aria-current="page"' : ''}>${icon(s[2])}<b>${s[1]}</b></a>`).join('')}</nav><p class="gsum"><b>${GAMES.filter(x => store.won(x[0])).length} من ${GAMES.length}</b> أنهيتها. يُحفظ تقدمك على جهازك، وفي <a href="#account">حسابك</a> إن سجّلت دخولك.</p>${sec[0] || isOff('day') ? '' : `<a class="dycard" href="#games-day"><img src="img/day/card.webp" alt="" width="640" height="360"><span><b>كهربائي الحي</b>امشِ في شقة بمنظور الشخص الأول، وافتح لوحة كهربائها. جولة أولى تجريبية.</span></a>`}${sec[3].map(([name, L]) => `<h2>${name}</h2><div class="gcards">${L.map(([k, t, d, i]) => `<a href="#games-${k}"${store.won(k) ? ' class="won"' : ''}>${icon(i)}<b>${GAMES.findIndex(x => x[0] === k) + 1}. ${t}</b><span>${d}</span>${isOff(k) ? '<em class="goff">متوقفة مؤقتًا</em>' : store.won(k) ? '<em>✓ أنهيتها</em>' : ''}</a>`).join('')}</div>`).join('')}${sec[0] ? `<h2>المراحل القادمة</h2><ol class="gnext" start="${GAMES.length + 1}">${NEXT.map(x => `<li>${x}</li>`).join('')}</ol>` : ''}<p class="hint">للتعلّم فقط. التمديدات الحقيقية يعملها فني مرخص. ألوان الأسلاك هنا: ${sec[0] ? 'البني للقدرة، والأحمر والأسود للتحكم، والأزرق للمحايد' : 'البني للطور، والأزرق للمحايد، والأخضر مع الأصفر للأرضي'}، وقد تختلف في بلدك.</p></div></section></div>`);
    return { el, title: 'العب وتعلّم' };
  }
  if (isOff(id)) return { el: make(`<div class="wrap wait"><h1>${game[1]}</h1><p>هذه اللعبة متوقفة مؤقتًا، ونعمل على إصلاحها. تقدّمك محفوظ.</p><a class="btn" href="#games${sec[0] && '-' + sec[0]}">بقية الألعاب</a></div>`), title: game[1] };
  const other = GAMES[(GAMES.indexOf(game) + 1) % GAMES.length], still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = make(`<div class="gplay"><h1 class="sr">${game[1]}</h1><canvas aria-hidden="true"></canvas><div class="gpl"></div><div class="gpt"></div><div class="gpflash" aria-hidden="true"></div>
    <div class="gptop"><a class="gpb" href="#games${sec[0] && '-' + sec[0]}" aria-label="رجوع">${icon('x')}</a><p class="gpstage"><b></b><i><span></span></i></p><button type="button" class="gpb gpsnd" aria-pressed="false" aria-label="كتم الصوت">الصوت</button></div>
    <div class="gpzoom"><button type="button" aria-label="تكبير">+</button><button type="button" aria-label="تصغير">−</button></div><div class="gpmeter" hidden></div><div class="gpdock"><p role="status"></p><div class="gpact"></div><div class="gphone" role="group" aria-label="تطبيق الجوال" hidden></div></div></div>`);
  let mod; try { mod = await Promise.all([import('../games/scene.js'), import('../games/levels.js'), import('../games/more.js'), import('../games/signal.js'), import('../games/teach.js'), import('../games/hunt.js'), import('../games/board.js'), import('../games/control.js'), import('../games/overload.js'), import('../games/twoplace.js'), import('../games/sequence.js'), import('../games/timed.js'), import('../games/sensors.js'), import('../games/alternate.js'), import('../games/reverse.js'), import('../games/shuttle.js'), import('../games/extension.js'), OWN[id]?.()]); } catch { mod = null; }
  const box = $('.gpt', el), dock = $('.gpdock', el), text = $('p', dock), act = $('.gpact', dock), meter = $('.gpmeter', el), btn = (t, f, hot) => { const b = make(`<button type="button" class="btn ${hot ? 'hot' : 'quiet'}">${esc(t)}</button>`); b.addEventListener('click', f); return b; };
  let w, stages, now = 0, over = false, list = [], notes = [];
  try { const L = mod[1].LEVELS[id] || mod[2].MORE[id] || mod[3].SIGNAL[id] || mod[5].HUNT[id] || mod[6].BOARD[id] || mod[7].CONTROL[id] || mod[8].OVERLOAD[id] || mod[9].TWOPLACE[id] || mod[10].SEQUENCE[id] || mod[11].TIMER[id] || mod[12].SENSORS[id] || mod[13].ALTERNATE[id] || mod[14].REVERSE[id] || mod[15].SHUTTLE[id] || mod[16].EXTENSION[id] || mod[17].default; w = mod[0].world($('canvas', el), { still, holes: L.holes }); } catch { text.textContent = 'متصفحك لا يعرض الرسوم ثلاثية الأبعاد، فلا تعمل اللعبة عليه.'; act.append(make('<a class="btn" href="#games">رجوع</a>')); return { el, title: game[1] }; }
  const g = {
    first: true, sound: play, hum: drone,
    say(t, ...acts) { const a = acts.filter(Boolean), held = a.some(q => q[0] === 'ارفع إصبعك'); dock.className = held ? 'gpdock held' : 'gpdock'; tidy(text, t); act.replaceChildren(...a.map(([l, f]) => btn(l === 'ارفع إصبعك' ? 'اترك الزر' : l, f, held))); },   // held: الزر ما زال مضغوطًا، فننبّه المستخدم
    flash() { if (still) return; const f = $('.gpflash', el); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); },
    meter(v, t, ok, tilt) { meter.hidden = v === undefined; if (v !== undefined) meter.innerHTML = `${tilt === undefined ? '' : `<span class="gpvial"><i style="left:${50 + Math.max(-42, Math.min(42, tilt * 180))}%"></i></span>`}<b dir="ltr">${v}</b><span class="${ok ? 'good' : ''}">${t}</span>`; },
    /** ملصقات تشرح أجزاء المشهد: ‏[نص، at()، صنف]. */
    notes(...l) { notes = l.map(([t, at, k]) => ({ at, el: make(`<p class="gnote ${k || ''}"><span>${esc(t).replace(/\n/g, '<br>')}</span></p>`) })); $('.gpl', el).replaceChildren(...notes.map(n => n.el)); },
    /** شاشة الجوال داخل اللعبة: ‏{title, net, rows}. الصف: {t نص، s صغير} أو {v قيمة، s} أو {b زر، on، f، off} أو {g: [أزرار]} أو {r: 0..100، f}. بلا وسيط تختفي. */
    phone(p) {
      const h = $('.gphone', el), was = document.activeElement?.closest('.gphone') && document.activeElement.textContent; h.hidden = !p; if (!p) { h.replaceChildren(); return; }
      const key = q => { const b = make(`<button type="button"${q.on === undefined ? '' : ` aria-pressed="${!!q.on}"`}${q.off ? ' disabled' : ''}>${esc(q.b)}</button>`); b.addEventListener('click', () => { play('tap'); q.f(); }); return b; };
      const row = q => { if (q.g) { const d = make('<div class="phg"></div>'); d.append(...q.g.map(key)); return d; } if (q.b) return key(q); if (q.r !== undefined) { const i = make(`<input type="range" min="0" max="100" step="5" value="${q.r}" aria-label="${esc(q.t)}"${q.off ? ' disabled' : ''}>`); i.addEventListener('change', () => q.f(+i.value)); return i; } return make(`<p class="${q.v !== undefined ? 'phv' : 'pht'}">${q.v !== undefined ? `<b dir="ltr">${esc(q.v)}</b>` : esc(q.t)}${q.s ? `<small>${esc(q.s)}</small>` : ''}</p>`); };
      h.replaceChildren(make(`<div class="phb"><span class="${p.net === false ? 'lost' : ''}">${p.net === false ? 'بلا شبكة' : 'Wi-Fi'}</span><i></i></div>`), make(`<strong>${esc(p.title)}</strong>`), ...p.rows.map(row)); if (was) [...h.querySelectorAll('button')].find(b => b.textContent === was)?.focus();
    },
    veil(k) { $('.gpl', el).hidden = k; },
    next() { go(now + 1); },
    fail(v, back) {
      over = true; drone(0); g.targets([]); g.meter(); g.phone(); navigator.vibrate?.(200);
      w.wait(still ? 0.1 : 1.1, () => { dock.className = `gpdock end ${v.kind === 'warn' ? 'mid' : 'bad'}`; text.innerHTML = `<b>${esc(v.title)}</b>${esc(v.text)}`; act.replaceChildren(btn('حاول من جديد', () => go(back), true)); });
    },
    win(v) { over = true; drone(0); store.win(id); g.targets([]); g.phone(); g.sound('ok'); dock.className = 'gpdock end ok'; text.innerHTML = `<b>${esc(v.title)}</b>${esc(v.text)}`; act.replaceChildren(make(`<a class="btn hot" href="#games-${other === game ? sec[0] : other[0]}">${other === game ? 'إلى القسم' : game === GAMES.at(-1) ? 'من البداية' : `التالي: ${other[1]}`}</a>`), btn('العب مرة أخرى', () => go(0))); },
    /** أهداف اللمس: {id, label, at(), tap, drag(p), drop, down, z}. */
    targets(l) {
      const key = document.activeElement?.dataset?.k; box.replaceChildren(); list = l;
      for (const x of l) {
        const b = x.el = make(`<button type="button" class="gtg ${x.cls || ''}${x.big ? ' big' : ''}" data-k="${x.id}" aria-label="${esc(x.label)}"${x.on ? ' aria-pressed="true"' : ''}>${x.tag ? `<b aria-hidden="true">${x.tag === 'EARTH' ? '<svg viewBox="0 0 24 24"><path d="M12 2v9M3 11h18M6.500 16h11M10 21h4"/></svg>' : x.tag}</b>` : ''}</button>`); let s = null, moved = false;
        b.addEventListener('pointerdown', e => { s = [e.clientX, e.clientY]; moved = false; b.setPointerCapture(e.pointerId); x.down?.(); });
        b.addEventListener('pointermove', e => { if (!s || !x.drag || (!moved && Math.hypot(e.clientX - s[0], e.clientY - s[1]) < 7)) return; if (!moved) { moved = true; b.classList.add('drag'); if (x.cls !== 'grab') play('pick'); } const r = el.getBoundingClientRect(); x.drag(w.ray(e.clientX - r.left, e.clientY - r.top, x.z ?? 1)); });
        const up = () => { if (!s) return; s = null; b.classList.remove('drag'); if (moved) x.drop?.(); };
        b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
        b.addEventListener('click', () => { if (moved) { moved = false; return; } x.tap?.(); });
        box.append(b); if (key === x.id) b.focus({ preventScroll: true });
      }
    },
  };
  g.teach = mod[4].TEACH[id]; g.what = mod[4].IF[id] || {}; g.tint = mod[4].TINT;
  function go(n) { now = n; over = false; drone(0); w.clear(); g.meter(); g.phone(); g.targets([]); g.notes(); g.veil(false); w.xray(0); $('.gpstage b', el).textContent = `${n + 1} من ${stages.length} · ${stages[n].name}`; $('.gpstage span', el).style.width = `${(n + 1) / stages.length * 100}%`; stages[n].enter(); g.first = false; }
  try { stages = (mod[1].LEVELS[id] || mod[2].MORE[id] || mod[3].SIGNAL[id] || mod[5].HUNT[id] || mod[6].BOARD[id] || mod[7].CONTROL[id] || mod[8].OVERLOAD[id] || mod[9].TWOPLACE[id] || mod[10].SEQUENCE[id] || mod[11].TIMER[id] || mod[12].SENSORS[id] || mod[13].ALTERNATE[id] || mod[14].REVERSE[id] || mod[15].SHUTTLE[id] || mod[16].EXTENSION[id] || mod[17].default).build(g, w); go(0); } catch (e) { w.dispose(); throw e; }
  act.addEventListener('click', e => { if (e.target.closest('.btn')) play('tap'); }, true);
  $('.gpsnd', el).addEventListener('click', e => { const b = e.currentTarget, m = b.getAttribute('aria-pressed') !== 'true'; mute(m); b.setAttribute('aria-pressed', m); });
  // على الحاسوب النص لوحة جانبية (app.css)، فلا يأخذ من ارتفاع المشهد
  const cv = $('canvas', el), aside = matchMedia('(min-width:1000px)'), low = () => aside.matches ? 0.16 * el.clientHeight : dock.offsetHeight + 24;
  const place = () => { for (const x of [...notes, ...list]) if (x.el) { let [a, b] = w.screen(x.at()); if (x.el.classList.contains('gnote')) { const W = cv.clientWidth, h = x.el.firstChild.offsetWidth / 2 + 6; if (a > -90 && a < W + 90) a = Math.max(h, Math.min(W - h, a)); } x.el.style.transform = `translate(${a.toFixed(1)}px,${b.toFixed(1)}px)`; } };
  loop(el, dt => { w.frame(dt, low()); place(); });
  // التكبير: إصبعان أو عجلة الفأرة أو الزران، ثم إصبع واحدة على المشهد لتحريكه
  const pts = new Map(), at = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, zoomed = () => { el.classList.toggle('zoomed', w.mag > 1.01); }; let two = false;
  el.addEventListener('pointerdown', e => { if (e.isPrimary) { pts.clear(); two = false; } pts.set(e.pointerId, at(e)); if (pts.size > 1) { two = true; e.stopPropagation(); } }, true);
  el.addEventListener('pointermove', e => { const old = pts.get(e.pointerId); if (!old) return; const p = at(e);
    if (pts.size === 2) { const o = [...pts].find(q => q[0] !== e.pointerId)[1], d = Math.hypot(old[0] - o[0], old[1] - o[1]); w.zoom(Math.hypot(p[0] - o[0], p[1] - o[1]) / (d || 1), (p[0] + o[0]) / 2, (p[1] + o[1]) / 2); w.pan((p[0] - old[0]) / 2, (p[1] - old[1]) / 2); zoomed(); }
    else if (!two && w.mag > 1 && e.target.matches('canvas')) w.pan(p[0] - old[0], p[1] - old[1]);
    pts.set(e.pointerId, p); if (two) e.stopPropagation(); }, true);
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, e => pts.delete(e.pointerId), true);
  el.addEventListener('click', e => { if (two && e.detail) { two = false; e.stopPropagation(); e.preventDefault(); } }, true);
  el.addEventListener('wheel', e => { if (e.target.closest('.gpdock')) return; e.preventDefault(); w.zoom(Math.exp(-e.deltaY * 0.0015), ...at(e)); zoomed(); }, { passive: false });
  $('.gpzoom', el).querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => { w.zoom(i ? 1 / 1.5 : 1.5, cv.clientWidth / 2, (el.clientHeight - low()) / 2 + 32); zoomed(); }));
  el.addEventListener('touchmove', e => e.cancelable && e.target.type !== 'range' && e.preventDefault(), { passive: false });   // السحب للعب، لا لتحديث الصفحة
  document.documentElement.classList.add('playing');
  onLeave(() => { drone(0); document.documentElement.classList.remove('playing'); w.dispose(); });
  return { el, title: game[1] };
}
