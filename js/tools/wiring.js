// مخططات توصيل شائعة: تضغط المفتاح في الرسم فترى أي سلك صار حيًا وأين يمر التيار.
import { $, $$, esc, make, reduced, rich } from '../ui.js';
import { pageHead } from '../pages/parts.js';

// سلك: [المسار، نوعه (L طور، N تعادل، T راجع من المفتاح، E أرضي، S جهد منخفض)، حي؟، يمر فيه تيار؟]
const lamp = (x, y, on) => `<g class="wl${on ? ' on' : ''}"><circle cx="${x}" cy="${y}" r="22"/><path d="M${x - 15} ${y - 15}l30 30M${x + 15} ${y - 15}l-30 30"/></g>`;
const blade = (k, x1, y1, x2, y2) => `<g class="wsw" data-s="${k}" role="button" tabindex="0" aria-label="مفتاح"><rect x="${Math.min(x1, x2) - 14}" y="${Math.min(y1, y2) - 26}" width="${Math.abs(x2 - x1) + 28}" height="${Math.abs(y2 - y1) + 52}" rx="8"/><path d="M${x1} ${y1}L${x2} ${y2}"/><circle cx="${x1}" cy="${y1}" r="4.500"/></g>`;
const dot = (...p) => p.map(([x, y]) => `<circle class="wd" cx="${x}" cy="${y}" r="4"/>`).join('');
const box = (x, y, w, h, t) => `<g class="wbx"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/><text x="${x + w / 2}" y="${y + h / 2 + 5}" text-anchor="middle">${t}</text></g>`;
export const WIRING = [
  { n: 'لمبة ومفتاح', d: 'أبسط توصيل في البيت.', s: { a: 0 }, on: s => !!s.a,
    w: s => [['M16 60H110', 'L', 1, s.a], ['M160 60H270V98', 'T', s.a, s.a], ['M270 142V230H16', 'N', 0, s.a], ['M16 256H312V120H292', 'E', 0, 0]], g: (s, on) => blade('a', 110, 60, s.a ? 160 : 152, s.a ? 60 : 36) + dot([160, 60]) + lamp(270, 120, on),
    p: ['الطور L يدخل المفتاح، ويخرج منه سلك راجع T إلى اللمبة.', 'التعادل N يذهب إلى اللمبة مباشرة ولا يمر بالمفتاح.', 'المفتاح يقطع الطور لا التعادل. لو قطع التعادل لانطفأت اللمبة وبقيت حية، فتصعق من يبدلها.'] },
  { n: 'لمبة الدرج بمفتاحين', d: 'تشعلها من الأسفل وتطفئها من الأعلى.', s: { a: 0, b: 1 }, on: s => s.a === s.b,
    w: s => { const o = s.a === s.b; return [['M16 60H78', 'L', 1, o], ['M124 38H224', 'T', !s.a, o && !s.a], ['M124 82H224', 'T', s.a, o && s.a], ['M270 60H304V128', 'T', o, o], ['M304 172V236H16', 'N', 0, o]]; }, g: (s, on) => blade('a', 78, 60, 124, s.a ? 82 : 38) + blade('b', 270, 60, 224, s.b ? 82 : 38) + dot([124, 38], [124, 82], [224, 38], [224, 82]) + lamp(304, 150, on),
    p: ['كل مفتاح له ثلاثة أطراف: مشترك وطرفان، فيوصل المشترك بأحدهما دائمًا. لا يوجد فيه وضع «إطفاء».', 'سلكان يصلان المفتاحين. تضيء اللمبة إذا أشار المفتاحان إلى السلك نفسه.', 'أي ضغطة من أي طرف تغير الحالة، لأنها تجعلهما يتفقان أو يختلفان.'] },
  { n: 'لمبة من ثلاثة أماكن', d: 'ممر طويل بثلاثة مفاتيح.', s: { a: 0, m: 0, b: 1 }, on: s => (s.a ^ s.m) === s.b,
    w: s => { const o = (s.a ^ s.m) === s.b, x = s.a ^ s.m; return [['M10 60H50', 'L', 1, o], ['M88 38H138', 'T', !s.a, o && !s.a], ['M88 82H138', 'T', s.a, o && s.a], ['M186 38H236', 'T', !x, o && !x], ['M186 82H236', 'T', x, o && x], ['M274 60H308V128', 'T', o, o], ['M308 172V236H10', 'N', 0, o]]; },
    g: (s, on) => blade('a', 50, 60, 88, s.a ? 82 : 38) + `<g class="wsw" data-s="m" role="button" tabindex="0" aria-label="المفتاح الأوسط"><rect x="126" y="14" width="72" height="92" rx="8"/><path d="${s.m ? 'M138 38L186 82M138 82L186 38' : 'M138 38H186M138 82H186'}"/></g>` + blade('b', 274, 60, 236, s.b ? 82 : 38) + dot([88, 38], [88, 82], [138, 38], [138, 82], [186, 38], [186, 82], [236, 38], [236, 82]) + lamp(308, 150, on),
    p: ['الطرفان مفتاحا درج، والأوسط مفتاح متقاطع بأربعة أطراف.', 'المتقاطع يمرر السلكين كما هما، أو يبدل بينهما. في الحالتين تنقلب حالة اللمبة.', 'تريد مكانًا رابعًا؟ أضف متقاطعًا آخر في الوسط.'] },
  { n: 'جرس الباب', d: 'محول صغير يجعل الزر آمنًا.', s: { a: 0 }, push: 1, on: s => !!s.a,
    w: s => [['M10 70H70', 'L', 1, 1], ['M10 150H70', 'N', 0, 1], ['M140 70H196', 'S', 1, s.a], ['M242 70H300V108', 'S', s.a, s.a], ['M300 152V200H160V150H140', 'S', 0, s.a]], g: (s, on) => box(70, 46, 70, 128, '230→12') + blade('a', 196, 70, 242, s.a ? 70 : 48) + dot([242, 70]) + `<g class="wl${on ? ' on ring' : ''}"><path d="M278 138q0-28 22-28t22 28zM272 138h56M296 144a5 5 0 0 0 8 0"/></g>`,
    p: ['المحول يخفض 230V إلى نحو 12V ويعزله عن الشبكة.', 'الزر خارج البيت ويبتل بالمطر، لكن جهده 12V فقط فلمسه آمن.', 'المحول موصول بالشبكة دائمًا ويسحب واطًا أو أقل وهو ينتظر.'] },
  { n: 'مروحة سقف بسرعات', d: 'مكثفات تبطئ المروحة بلا حرارة.', s: { a: 0 }, max: 3, on: s => !!s.a,
    w: s => [['M10 90H70', 'L', 1, s.a], ['M116 40H142M158 40H200V90', 'T', s.a === 1, s.a === 1], ['M116 90H142M158 90H200', 'T', s.a === 2, s.a === 2], ['M116 140H200V90', 'T', s.a === 3, s.a === 3], ['M200 90H268', 'T', s.a, s.a], ['M290 114V236H10', 'N', 0, s.a]],
    g: s => blade('a', 70, 90, ...[[104, 62], [116, 40], [116, 90], [116, 140]][s.a]) + dot([116, 40], [116, 90], [116, 140]) + '<path class="wc" d="M142 28v24M158 28v24M142 78v24M158 78v24"/><text class="wt" x="150" y="22" text-anchor="middle">1</text><text class="wt" x="150" y="72" text-anchor="middle">2</text><text class="wt" x="150" y="158" text-anchor="middle">3</text>' + `<g class="wl${s.a ? ' fan f' + s.a : ''}"><circle cx="290" cy="90" r="23"/><path class="bl" d="M290 90q-12-18 0-20q12 2 0 20q18-12 20 0q-2 12-20 0q12 18 0 20q-12-2 0-20q-18 12-20 0q2-12 20 0"/></g>`,
    p: ['المكثف على التوالي يأخذ جزءًا من الجهد، فتضعف المروحة وتبطؤ.', 'السرعة 1 مكثف صغير، و2 مكثف أكبر، و3 مباشرة بلا مكثف.', 'المنظم القديم كان مقاومة تحوّل الفرق إلى حرارة. المكثف لا يكاد يضيّع شيئًا.'] },
  { n: 'لمبة بحساس حركة', d: 'تضيء ليلًا عند مرور أحد.', s: { a: 1, n: 0 }, names: { a: ['لا حركة', 'حركة'], n: ['نهار', 'ليل'] }, on: s => !!(s.a && s.n),
    w: s => { const o = s.a && s.n; return [['M10 60H100', 'L', 1, 1], ['M130 100V236', 'N', 0, 1], ['M180 60H284V108', 'T', o, o], ['M284 152V236H10', 'N', 0, 1]]; }, g: (s, on) => box(96, 34, 88, 66, 'PIR') + dot([130, 236]) + lamp(284, 130, on),
    p: ['الحساس يحتاج الطور والتعادل معًا ليشغّل إلكترونياته، لذلك يصله N أيضًا.', 'داخله ريليه يوصل الطور إلى اللمبة عند الشرطين: حركة وظلام.', 'يلتقط تغير الحرارة أمامه، فقد تشغّله قطة أو هواء ساخن. ومؤقته يبقي اللمبة مضاءة بعد آخر حركة.'] },
  { n: 'سخان بمفتاح قطبين', d: 'يقطع الطور والتعادل معًا.', s: { a: 0 }, on: s => !!s.a,
    w: s => [['M10 60H100', 'L', 1, s.a], ['M150 60H236', 'L', s.a, s.a], ['M10 120H100', 'N', 0, s.a], ['M150 120H236', 'N', 0, s.a], ['M10 236H290V152', 'E', 0, 0]],
    g: (s, on) => `<g class="wsw" data-s="a" role="button" tabindex="0" aria-label="مفتاح قطبين"><rect x="86" y="26" width="78" height="110" rx="8"/><path d="${s.a ? 'M100 60H150M100 120H150' : 'M100 60L142 38M100 120L142 98'}"/><path class="lnk" d="M124 ${s.a ? '60V120' : '48V108'}"/></g>` + dot([100, 60], [150, 60], [100, 120], [150, 120]) + `<g class="wl${on ? ' on' : ''}"><rect x="236" y="36" width="80" height="116" rx="14"/><path d="M252 60h44l-44 20h44l-44 20h44l-44 20"/></g>`,
    p: ['الذراعان مربوطان، فيتحركان معًا ويفصلان السخان كليًا عن الشبكة.', 'هذا أأمن للماء والمعدن: حتى لو انعكس الطور والتعادل في الجدار يبقى السخان مفصولًا.', 'سلك الأرضي لا يمر بأي مفتاح ولا يُقطع أبدًا.'] },
];
const KEY = { L: 'طور', T: 'راجع من المفتاح', N: 'تعادل', E: 'أرضي', S: 'جهد منخفض' };
const NM = { a: 'المفتاح الأول', m: 'المفتاح الأوسط', b: 'المفتاح الثاني' };

export default async function (at) {
  const T = 'مخططات التوصيل', x = WIRING[at - 1];
  if (at != null && !x) throw new Error('هذا المخطط غير موجود.');
  if (!x) return { title: T, el: make(`<div>${pageHead({ path: [['#tools', 'الأدوات']], title: T, desc: 'توصيلات تراها كل يوم. اضغط المفاتيح وتتبع التيار.' })}<section><div class="wrap"><ol class="rows wlist">${WIRING.map((w, i) => `<li><a href="#wiring-${i + 1}"><b>${i + 1}. ${esc(w.n)}</b><small>${esc(w.d)}</small></a></li>`).join('')}</ol></div></section></div>`) };
  const s = { ...x.s }, kinds = [...new Set(x.w(s).map(w => w[1]))], i = +at;
  const el = make(`<div>${pageHead({ path: [['#tools', 'الأدوات'], ['#wiring', T]], title: x.n, desc: x.d })}<section><div class="wrap wirx"><div class="sheet"></div><div class="wside"><p class="wsay" role="status"></p><div class="opts wb"></div><ul class="wkey">${kinds.map(k => `<li class="k${k}"><i></i>${KEY[k]}</li>`).join('')}</ul><h2>كيف يعمل</h2><ol class="why">${x.p.map(t => `<li><span>${rich(t)}</span></li>`).join('')}</ol>
    <div class="opts wn">${i > 1 ? `<a class="btn quiet" href="#wiring-${i - 1}">السابق</a>` : ''}${i < WIRING.length ? `<a class="btn quiet" href="#wiring-${i + 1}">التالي: ${esc(WIRING[i].n)}</a>` : ''}</div>
    <p class="hint">للفهم لا للتنفيذ. ألوان الأسلاك تختلف بين البلدان، فلا تعتمد على اللون: افصل القاطع وقس بنفسك، أو اطلب كهربائيًا.</p></div></div></section></div>`);
  const ks = Object.keys(s);
  const paint = () => {
    const on = x.on(s);
    $('.sheet', el).innerHTML = `<svg class="wsvg${reduced() ? ' still' : ''}" viewBox="0 0 340 270" role="group" aria-label="${esc(x.n)}">${x.w(s).map(([d, k, live, run]) => `<path class="wi k${k}${live ? ' live' : ''}" d="${d}"/>${run ? `<path class="wf" d="${d}"/>` : ''}`).join('')}${x.g(s, on)}</svg>`;
    $('.wsay', el).innerHTML = x.max ? (s.a ? `المروحة تدور على السرعة ${s.a}.` : 'المروحة متوقفة.') : x.push ? (on ? 'الجرس يرن ما دمت ضاغطًا.' : 'الزر مفتوح، فلا تيار في الجرس.') : on ? 'الدائرة مكتملة: التيار يذهب من الطور ويعود من التعادل.' : 'الطريق مقطوع. السلك المضيء حي، لكن لا تيار يمر إلى الحمل.';
    $('.wb', el).innerHTML = ks.map(k => `<button type="button" data-s="${k}" aria-pressed="${!!s[k]}">${x.max ? `السرعة ${s.a || 'صفر'}، غيّرها` : x.push ? 'اضغط الزر' : x.names ? x.names[k][s[k]] : ks.length > 1 ? NM[k] : s.a ? 'افتح المفتاح' : 'أغلق المفتاح'}</button>`).join('');
  };
  let tm = 0;
  const hit = (k, key) => { clearTimeout(tm); s[k] = x.max ? (s[k] + 1) % (x.max + 1) : x.push ? 1 : 1 - s[k]; paint(); if (key) $(`${key} [data-s=${k}]`, el)?.focus({ preventScroll: true }); if (x.push) tm = setTimeout(() => { s[k] = 0; if (el.isConnected) paint(); }, 1400); };
  el.addEventListener('click', e => { const g = e.target.closest('[data-s]'); if (g) hit(g.dataset.s, g.closest('.wb') ? '.wb' : '.wsvg'); });
  el.addEventListener('keydown', e => { const g = e.target.closest('g[data-s]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); hit(g.dataset.s, '.wsvg'); } });
  paint();
  return { el, title: x.n };
}
