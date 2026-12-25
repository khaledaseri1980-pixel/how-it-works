// توصيل ستار ودلتا: علبة المحرك والملفات والجهد في رسم واحد يتغير معًا، ثم أسلاك لوحة ستار دلتا.
import { $, choice, esc, icon, make, rich } from '../ui.js';
import { pageHead } from '../pages/parts.js';
import { realBox } from '../visuals/real.js';

export const SRC = [['ABB: كتيب بادئات ستار دلتا', 'https://library.e.abb.com/public/15e87a4a627c26d2c1256f0800219d52/1SBC009500R1002.pdf'], ['Bitzer: التوصيل المباشر ستار أو دلتا حسب الشبكة', 'https://www.bitzer.de/shared_media/html/at-330/en-GB/387321995387367563.html'], ['Inverter Drive: شرح توصيل المحرك ستار ودلتا', 'https://inverterdrive.com/help-and-guidance/motors-star-delta'], ['Siemens: تجميعات ستار دلتا وضبط الحماية', 'https://assets.new.siemens.com/siemens/assets/api/uuid:511aff77-33f6-4098-a9c7-1cb1e19ee55b/siep-b10213-00sbstern-dreieck-kombinationen-tabenus-144.pdf'], ['Control.com: أسلاك ستار دلتا', 'https://control.com/technical-articles/star-delta-wiring-for-reduced-voltage-starting-of-3-phase-motors/']];
/** جهد الملف، وحكمه: coil الجهد الذي صُنع له الملف، وnet جهد الشبكة بين طورين. */
export function check(coil, net, mode) {
  const v = Math.round(mode === 'star' ? net / Math.sqrt(3) : net), r = v / coil;
  return { v, r, k: r > 1.1 ? 'bad' : r < 0.9 ? 'warn' : 'ok' };
}
const C = { U: '#f57c14', V: '#2f80ed', W: '#2f9e5b' }, PH = ['#8a5530', 'var(--ink)', '#8d949c'], X = [80, 170, 260], TOP = ['W2', 'U2', 'V2'], LOW = ['U1', 'V1', 'W1'];
const at = n => { const i = TOP.indexOf(n), j = LOW.indexOf(n); return i < 0 ? [X[j], 170] : [X[i], 80]; };
const t = (x, y, s, a = 'middle', c = '') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${s}</text>`;
/** علبة التوصيل. الخطوط الملونة المتقطعة هي الملفات خلف اللوح. */
export const boxSvg = m => `<svg class="sdv" viewBox="0 0 340 270" role="group" aria-label="علبة التوصيل، ${m === 'star' ? 'نجمة' : 'دلتا'}" direction="ltr"><rect class="sdb" x="30" y="24" width="280" height="196" rx="10"/>
  ${['U', 'V', 'W'].map(k => { const [a, b] = at(k + 1), [c, d] = at(k + 2); return `<path class="sdc" data-n="${k}" stroke="${C[k]}" d="M${a} ${b}L${c} ${d}"/>`; }).join('')}
  ${(m === 'star' ? [[80, 80, 170, 80], [170, 80, 260, 80]] : X.map(x => [x, 80, x, 170])).map(([a, b, c, d]) => `<path class="sdj" data-n="bar" d="M${a} ${b}L${c} ${d}"/>`).join('')}
  ${X.map((x, i) => `<path data-n="L${i + 1}" stroke="${PH[i]}" stroke-width="6" d="M${x} 252V170"/>${t(x + 9, 246, 'L' + (i + 1), 'start')}`).join('')}
  ${[...TOP, ...LOW].map(n => { const [x, y] = at(n), up = y < 100; return `<g data-n="${n}" role="button" tabindex="0" aria-label="${n}"><circle cx="${x}" cy="${y}" r="24" fill="#0000" stroke="none"/><circle class="sds" cx="${x}" cy="${y}" r="13"/>${t(up ? x : x - 18, up ? 54 : 202, n, up ? 'middle' : 'end', 'b')}</g>`; }).join('')}</svg>`;
const coil = (k, a, b, on) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, q = L / 2 - 28; return `<g data-n="${k}" role="button" tabindex="0" aria-label="الملف ${k}" transform="translate(${a}) rotate(${g})"><path stroke="#0000" stroke-width="34" d="M8 0H${L - 8}"/><path class="sdw${on ? ' run' : ''}" stroke="${C[k]}" d="M0 0H${q}a7 7 0 0 1 14 0a7 7 0 0 1 14 0a7 7 0 0 1 14 0a7 7 0 0 1 14 0H${L}"/></g>`; };
/** الملفات بشكلها: ثلاثة تلتقي في نقطة، أو حلقة مثلثة. */
export const coilSvg = (m, v, net) => {
  const A = [170, 34], B = [292, 226], D = [48, 226], N = [170, 158], p = m === 'star' ? [['U', A, N], ['V', B, N], ['W', D, N]] : [['U', A, B], ['V', B, D], ['W', D, A]];
  const ends = m === 'star' ? ['U1', 'V1', 'W1'] : ['U1، W2', 'V1، U2', 'W1، V2'];
  return `<svg class="sdv" viewBox="0 0 340 270" role="group" aria-label="شكل الملفات" direction="ltr">${p.map(([k, a, b]) => coil(k, a, b, 1)).join('')}${[A, B, D].map((q, i) => `<circle cx="${q[0]}" cy="${q[1]}" r="6" fill="${PH[i]}" stroke="none"/>`).join('')}
  ${t(182, 26, 'L1', 'start', 'b')}${t(300, 246, 'L2', 'middle', 'b')}${t(40, 246, 'L3', 'middle', 'b')}${t(160, 26, ends[0], 'end')}${t(270, 264, ends[1])}${t(70, 264, ends[2])}
  ${m === 'star' ? `<circle cx="170" cy="158" r="6" fill="var(--ink)" stroke="none"/>${t(170, 182, 'W2  U2  V2')}${t(184, 100, v + ' V', 'start', 'v')}` : t(170, 170, v + ' V', 'middle', 'v')}${t(170, 222, net + ' V', 'middle', m === 'star' ? '' : 'hide')}</svg>`;
};
const SAY = { U: 'الملف الأول، من U1 إلى U2.', V: 'الملف الثاني، من V1 إلى V2.', W: 'الملف الثالث، من W1 إلى W2.', bar: 'جسر نحاس يأتي مع المحرك. أفقي يعني نجمة، ورأسي يعني دلتا.', L1: 'الطور الأول، يدخل على U1 في الحالتين.', L2: 'الطور الثاني، يدخل على V1 في الحالتين.', L3: 'الطور الثالث، يدخل على W1 في الحالتين.' };
const tell = (n, m) => SAY[n] || `${n}: ${n[1] === '1' ? 'بداية' : 'نهاية'} الملف ${{ U: 'الأول', V: 'الثاني', W: 'الثالث' }[n[0]]}. ${n[1] === '1' ? 'يدخل عليها الطور' : m === 'star' ? 'تلتقي هنا بالنهايتين الأخريين' : `متصلة ببداية ${{ U2: 'V1', V2: 'W1', W2: 'U1' }[n]}`}.`;
const table = (h, r) => `<div class="scroll"><table class="cmp"><thead><tr>${h.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${r.map(([a, ...b]) => `<tr><th scope="row">${rich(a)}</th>${b.map(x => `<td>${rich(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const qa = l => `<div class="qa">${l.map(([q, a]) => `<details><summary><b>${esc(q)}</b></summary>${a}</details>`).join('')}</div>`;
const list = l => `<ol class="why">${l.map(x => `<li><span>${rich(x)}</span></li>`).join('')}</ol>`;
const T = 'توصيل ستار ودلتا';

export default async function () {
  const st = { m: 'star', coil: 230, net: 400 };
  const el = make(`<div>${pageHead({ path: [['#tools', 'الأدوات']], title: T, desc: 'طريقتان لوصل ملفات المحرك الثلاثة: نجمة أو مثلث.' })}<section><div class="wrap cbt1">
    <div><h2>ما هما؟</h2><p>في المحرك ثلاثي الأطوار ثلاثة ملفات، ولكل ملف بداية ونهاية، فتخرج إلى علبة التوصيل ستة أطراف.</p><dl class="cbf"><div><dt>ستار (نجمة)</dt><dd>نهايات الملفات الثلاث تلتقي في نقطة واحدة. كل ملف يأخذ جهدًا أقل بـ1.73 مرة.</dd></div><div><dt>دلتا (مثلث)</dt><dd>نهاية كل ملف موصولة ببداية الذي بعده. كل ملف يأخذ الجهد كاملًا.</dd></div><div><dt>أين تراهما</dt><dd>مضخات الماء والمراوح الكبيرة والضواغط والمصاعد، ومحولات الكهرباء في الشارع.</dd></div><div><dt>تخيّل</dt><dd>ثلاثة أصدقاء يمسكون حبالًا. في النجمة يربطون أطرافها في عقدة واحدة وسطهم. في الدلتا يمسك كل واحد بيد التالي فيصيرون حلقة.</dd></div></dl></div>
    <div><h2>جرّب التوصيل</h2><p>بدّل بين الطريقتين وراقب الجسور والملفات والجهد معًا. ثم غيّر لوحة المحرك لترى متى يحترق.</p><div class="sdq"></div><p class="sdr" role="status"></p><div class="cbx sheet"><div class="s1"></div><div class="s2"></div></div><p class="linfo" role="status">المس أي طرف أو ملف لتعرفه. الخط المتقطع الملون هو الملف داخل المحرك.</p></div>
    <div class="l3d"></div>
    <div><h2>أيهما أختار؟</h2><p>اقرأ لوحة المحرك. الرقم الأصغر هو جهد الملف نفسه، أي جهد الدلتا. والأكبر جهد النجمة.</p>${table(['المكتوب على اللوحة', 'شبكة 400V', 'شبكة 230V بين طورين'], [['230/400V Δ/Y', 'نجمة فقط', 'دلتا'], ['400/690V Δ/Y', 'دلتا، ويصلح للبدء ستار دلتا', 'لا يناسبها']])}<p class="hint">قد تجد 220/380 أو 380/660 على المحركات الأقدم. الفكرة نفسها. وتأكد أيضًا من التردد: فهو 50 أو 60 هرتز حسب البلد.</p></div>
    <div><h2>خطوات التوصيل الثابت</h2>${list(['افصل القاطع واقفله، وتأكد بالمقياس أن الجهد صفر.', 'اقرأ اللوحة وقارنها بجهد شبكتك، واختر نجمة أو دلتا.', 'للنجمة: جسران أفقيان على W2 وU2 وV2. للدلتا: ثلاثة جسور رأسية، W2 مع U1، وU2 مع V1، وV2 مع W1.', 'صل L1 على U1، وL2 على V1، وL3 على W1، والأرضي على برغيه.', 'شد الصواميل، فالبرغي الرخو يسخن ويحترق.', 'شغّله لحظة وانظر إلى الاتجاه. إن دار بالعكس فبدّل أي طورين من L1 وL2 وL3 بعد فصل الكهرباء.'])}</div>
    <div><h2>البدء ستار دلتا</h2><p>هنا تبدأ اللوحة بالنجمة ليخف التيار، ثم تنتقل إلى الدلتا. تُرفع الجسور كلها من العلبة، وتمتد ستة أسلاك إلى ثلاثة كونتاكتورات:</p>${table(['الكونتاكتور', 'ما يصله', 'متى يعمل'], [['الرئيسي', 'L1 إلى U1، وL2 إلى V1، وL3 إلى W1', 'طول الوقت'], ['النجمة', 'يجمع W2 وU2 وV2 معًا', 'ثوانٍ عند البدء'], ['الدلتا', 'L1 إلى W2، وL2 إلى U2، وL3 إلى V2', 'بعد أن يفصل كونتاكتور النجمة']])}
      <dl class="cbf"><div><dt>ما تكسبه</dt><dd>تيار البدء من الشبكة ينزل إلى الثلث.</dd></div><div><dt>ما تدفعه</dt><dd>العزم أيضًا ينزل إلى الثلث، فلا تصلح لحمل ثقيل من البداية.</dd></div><div><dt>ضبط الحماية</dt><dd>إذا كانت على أسلاك الكونتاكتور الرئيسي بعد التفرع فاضبطها على 0.58 من تيار المحرك. محرك 30A تضبطه على 17.4A.</dd></div></dl>
      <p class="pnext"><a class="btn" href="#control-stardelta">شغّل الدائرة كاملة</a><a class="btn quiet" href="#topic-motor-starters">درس بدء المحركات</a></p></div>
    <div><h2>أخطاء وأسئلة</h2>${qa([
      ['وصلت محرك 230/400 دلتا على 400', '<p>كل ملف يأخذ 400 فولت وهو مصنوع لـ230. يرتفع تياره بشدة ويحترق في دقائق إن لم تفصل الحماية.</p>'],
      ['وصلت محرك 400/690 نجمة على 400 وتركته', '<p>يدور، لكن عزمه ثلث العزم. مع الحمل يبطؤ ويسحب تيارًا زائدًا ويسخن.</p>'],
      ['يطن ولا يدور عند الانتقال إلى الدلتا', '<p>أسلاك الدلتا مبدّلة. لو دخل L1 على U1 وU2 معًا صار طرفا الملف على الطور نفسه، فلا جهد عليه. طابق الجدول أعلاه: L1 مع W2، وL2 مع U2، وL3 مع V2.</p>'],
      ['نسيت الجسور ووصلت ستة أسلاك', '<p>قصر مباشر بين الأطوار لحظة التشغيل. ارفع الجسور كلها قبل وصل لوحة ستار دلتا.</p>'],
      ['لماذا W2 فوق U1 وليس U2؟', '<p>لتصنع الدلتا بجسور مستقيمة. لو كان U2 فوق U1 لوصل الجسر الرأسي طرفي الملف نفسه.</p>'],
      ['الأطراف الستة بلا أرقام، كيف أعرفها؟', '<p>والمحرك مفصول، قس الاستمرارية: كل طرفين بينهما مقاومة صغيرة هما ملف واحد، فتخرج ثلاثة أزواج. أما أي طرف بداية وأيها نهاية فيحتاج فحصًا آخر يعرفه فني اللف.</p>'],
      ['محركي فيه ثلاثة أسلاك فقط', '<p>وُصل في المصنع نجمة أو دلتا من الداخل، فلا تستطيع بدءه ستار دلتا. استعمل بادئًا ناعمًا أو <a href="#topic-vfd">مغير تردد</a>.</p>'],
      ['وفي المحولات؟', '<p>الفكرة نفسها. محول الشارع عادة دلتا من جهة الجهد العالي ونجمة من جهة البيوت، لأن نقطة النجمة هي التي يخرج منها التعادل.</p>'],
    ])}</div>
    <aside class="safety">${icon('safety')}<div><h3>عمل فني مرخص</h3><p>هذا شرح لتفهم وتراقب. التوصيل على ثلاثة أطوار يحتاج فنيًا مرخصًا والتيار مفصولًا. والرسم داخل غطاء علبة المحرك يسبق أي شرح عام.</p></div></aside>
    <details class="refs"><summary>المراجع</summary><ul>${SRC.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener"><bdi>${n}</bdi></a></li>`).join('')}</ul></details></div></section></div>`);
  const verdict = q => `<b>${{ ok: 'توصيل صحيح', warn: 'المحرك ضعيف', bad: 'المحرك يحترق' }[q.k]}</b> ${rich(`يصل كل ملف ${q.v}V، وهو مصنوع لـ${st.coil}V. ${{ ok: 'يعمل بقوته الكاملة.', warn: `عزمه نحو ${Math.round(q.r * q.r * 100)}% فقط. يصلح ثوانيَ عند البدء، لا للتشغيل الدائم.`, bad: 'التيار يرتفع كثيرًا ويذوب عزل الملف.' }[q.k]}`)}`;
  const paint = () => { const q = check(st.coil, st.net, st.m); $('.s1', el).innerHTML = boxSvg(st.m); $('.s2', el).innerHTML = coilSvg(st.m, q.v, st.net); const r = $('.sdr', el); r.className = 'sdr ' + q.k; r.innerHTML = verdict(q); };
  const row = (n, ...a) => { const d = make(`<div><b>${n}</b></div>`); d.append(choice(n, ...a)); return d; };
  $('.sdq', el).append(row('التوصيل', [['star', 'نجمة'], ['delta', 'دلتا']], st.m, v => { st.m = v; paint(); }), row('لوحة المحرك', [['230', '230/400'], ['400', '400/690']], '230', v => { st.coil = +v; paint(); }), row('الشبكة', [['400', '400 فولت'], ['230', '230 فولت']], '400', v => { st.net = +v; paint(); }));
  const pick = e => { const g = e.target.closest('.sdv [data-n]'); if (g) $('.linfo', el).textContent = tell(g.dataset.n, st.m); return g; };
  el.addEventListener('click', pick); el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && pick(e)) e.preventDefault(); });
  $('.l3d', el).replaceWith(realBox('sd-box', 'علبة التوصيل ثري دي')); paint();
  // الورقة تعرض الطريقتين معًا
  el.forPrint = copy => { const h = $('.sdq', copy).parentElement; h.innerHTML = `<h2>التوصيلتان على شبكة 400 فولت</h2>${[['star', 'نجمة', 231], ['delta', 'دلتا', 400]].map(([m, n, v]) => `<h3>${n}</h3><div class="cbx sheet">${boxSvg(m)}${coilSvg(m, v, 400)}</div>`).join('')}`; };
  return { el, title: T };
}
