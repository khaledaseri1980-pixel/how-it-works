// كيف تقيس: ملتيميتر تختار وضعه ومنفذ سلكه وما تقيسه، فترى القراءة أو نتيجة الخطأ.
import { $, $$, choice, esc, make, rich } from '../ui.js';
import { pageHead } from '../pages/parts.js';

// kind: مصدر متردد، أو مستمر، أو مقاومة بلا جهد، أو دائرة قُطعت لقياس تيارها
export const THINGS = {
  socket: { n: 'مقبس الجدار', kind: 'ac', v: 230, best: ['va', 'v'], how: 'السلك الأسود في COM والأحمر في VΩ. اختر V~، وأمسك المقابض خلف الحاجز، ثم ضع الطرفين في فتحتي المقبس.' },
  aa: { n: 'بطارية صغيرة', kind: 'dc', v: 1.58, best: ['vd', 'v'], how: 'اختر V⎓. الأحمر على الموجب والأسود على السالب. جديدة نحو 1.6 V، وتحت 1.2 V شبه فارغة.' },
  car: { n: 'بطارية سيارة', kind: 'dc', v: 12.6, best: ['vd', 'v'], how: 'اختر V⎓ والمحرك مطفأ. 12.6 V ممتلئة، و12.0 V شبه فارغة، ونحو 14 V والمحرك يعمل.' },
  fuse: { n: 'فيوز سليم', kind: 'r', r: 0.2, best: ['bp', 'v'], how: 'أخرج الفيوز من مكانه. اختر الصفير وضع الطرفين على جانبيه: يصفر.' },
  blown: { n: 'فيوز محترق', kind: 'r', r: Infinity, best: ['bp', 'v'], how: 'أخرج الفيوز من مكانه. اختر الصفير: صامت ويعرض OL، فهو مقطوع.' },
  res: { n: 'مقاومة 1kΩ', kind: 'r', r: 1000, best: ['om', 'v'], how: 'ارفع أحد طرفيها من الدائرة وافصل الكهرباء. اختر Ω. القراءة ضمن سماحيتها سليمة.' },
  lamp: { n: 'تيار لمبة 12V', kind: 'i', v: 12, i: 0.41, best: ['ad', 'a'], how: 'اقطع الدائرة في نقطة، وانقل الأحمر إلى منفذ 10A، واختر A⎓، ثم أكمل الدائرة بالجهاز نفسه. أعد السلك إلى VΩ فور الانتهاء.' },
};
export const DIAL = [['off', 'OFF', 'مطفأ'], ['va', 'V~', 'جهد متردد'], ['vd', 'V⎓', 'جهد مستمر'], ['om', 'Ω', 'مقاومة'], ['bp', '♪', 'صفير'], ['ad', 'A⎓', 'تيار مستمر']];
/** القراءة ومعناها: st = ok صحيح، mid قراءة مضللة، bad خطر. */
export function read(k, dial, jack, swap) {
  const t = THINGS[k], src = t.kind === 'ac' || t.kind === 'dc', live = t.kind !== 'r', n = (x, d) => (swap ? -x : x).toFixed(d);
  if (dial === 'off') return { d: '', st: 'mid', say: 'الجهاز مطفأ. أدر المقبض إلى الوضع المناسب.' };
  if (jack === 'a') {
    if (src) return { d: '- - -', st: 'bad', say: t.kind === 'ac' ? 'قصر! منفذ 10A مقاومته شبه صفر، فكأنك وصلت فتحتي المقبس بسلك. شرارة وحروق، والفيوز الداخلي يحترق إن كان الجهاز جيدًا. هذا أخطر خطأ بالملتيميتر، ويحدث مهما كان وضع المقبض.' : 'قصر! منفذ 10A وصل طرفي البطارية مباشرة. بطارية السيارة تعطي مئات الأمبيرات فتذيب الأسلاك، والصغيرة تسخن وتفرغ.' };
    if (t.kind === 'i') return dial === 'ad' ? { d: n(t.i, 2), u: 'A', st: 'ok', lit: 1, say: 'صحيح. التيار كله يمر داخل الجهاز، فاللمبة مضاءة كأن الجهاز سلك.' } : { d: '0.00', st: 'mid', lit: 1, say: 'اللمبة مضاءة لأن التيار يمر من منفذ 10A، لكن المقبض ليس على A⎓ فلا يعرضه.' };
    return { d: dial === 'ad' ? '0.00' : 'OL', st: 'mid', say: 'لا جهد هنا ليمر تيار. انقل السلك الأحمر إلى منفذ VΩ.' };
  }
  if (dial === 'ad') return { d: '0.00', st: 'mid', say: t.kind === 'i' ? 'المقبض صحيح لكن السلك الأحمر في VΩ. انقله إلى منفذ 10A، فاللمبة ما زالت مطفأة.' : src ? 'لا تقس تيار مصدر مباشرة! السلك هنا في VΩ فسلمت. لو كان في 10A لحدث قصر.' : 'لا جهد هنا فلا تيار. تريد Ω أو الصفير.' };
  if (dial === 'om' || dial === 'bp') {
    if (live) return { d: 'Err', st: 'bad', say: t.kind === 'ac' ? 'خطر! قياس المقاومة على جهد الشبكة قد يتلف الجهاز، وفي الرديء ينفجر. افصل الكهرباء أولًا وتأكد بوضع V~.' : 'لا تقس المقاومة وفي الدائرة جهد: القراءة بلا معنى وقد يتلف الجهاز. افصل المصدر أولًا.' };
    const o = t.r === Infinity, beep = dial === 'bp' && t.r < 30;
    return { d: o ? 'OL' : t.r >= 1000 ? (t.r / 1000).toFixed(3) : t.r.toFixed(1), u: o ? '' : t.r >= 1000 ? 'kΩ' : 'Ω', st: 'ok', beep, say: o ? 'OL تعني أكبر مما يقيسه، أي طريق مقطوع. الفيوز محترق.' : beep ? 'صفير: الطريق متصل. الأعشار الباقية هي مقاومة أسلاك الجهاز نفسها.' : dial === 'bp' ? 'لا يصفر، لأنه لا يصفر إلا تحت نحو 30 Ω. القطعة ليست مقطوعة، فاستعمل Ω.' : k === 'res' ? 'سليمة. الجهاز دفع تيارًا صغيرًا معروفًا وقاس الجهد عليها.' : 'قريبة من الصفر، فالفيوز سليم. الصفير أسرع هنا.' };
  }
  if (t.kind === 'r') return { d: '0.0', u: 'V', st: 'mid', say: 'لا جهد في قطعة مفصولة. اختر Ω أو الصفير.' };
  if (dial === 'va') return t.kind === 'ac' ? { d: '230.4', u: 'V', st: 'ok', say: 'صحيح. القيمة الفعالة، ولا يهم أي السلكين أين. المسموح عالميًا بين 207 و253 V، وفي السعودية بين 218 و241 V.' } : { d: '0.0', u: 'V', st: 'mid', say: 'البطارية جهدها مستمر، وهذا الوضع يرى المتغير فقط. بعض الأجهزة يعرض رقمًا خاطئًا. اختر V⎓.' };
  if (t.kind === 'ac') return { d: '0.0', u: 'V', st: 'bad', say: 'صفر كاذب! المقبس حي بـ230V، لكن الوضع V⎓ يعرض المتوسط، ومتوسط المتردد صفر. من صدّق هذا الصفر صُعق.' };
  if (t.kind === 'i') return { d: n(12, 1), u: 'V', st: 'mid', say: 'قست جهدًا لا تيارًا. مقاومة الجهاز هنا هائلة، فتوقف التيار وظهر جهد البطارية كله على القطع. هكذا تكتشف مكان انقطاع سلك.' };
  return { d: n(t.v, 2), u: 'V', st: 'ok', say: swap ? 'السالب يعني أن السلكين معكوسان، والقيمة صحيحة ولا ضرر. هكذا تعرف الموجب من السالب.' : t.v > 10 ? 'صحيح. ممتلئة والمحرك مطفأ.' : 'صحيح. بطارية جديدة.' };
}
const PIC = {
  socket: '<rect x="206" y="96" width="98" height="98" rx="10"/><circle cx="255" cy="145" r="36"/><circle cx="240" cy="145" r="5" class="dk"/><circle cx="270" cy="145" r="5" class="dk"/>',
  aa: '<rect x="222" y="112" width="70" height="60" rx="5"/><path d="M292 130h8v24h-8M272 142h10M277 137v10M232 142h9"/>', car: '<path d="M204 112h102v72H204zM218 112v-12h18v12M274 112v-12h18v12M278 134h12M284 128v12M220 134h12"/>',
  fuse: '<path d="M212 126h20v36h-20zM278 126h20v36h-20zM232 130h46v28h-46z"/><path class="hot" d="M232 144h46"/>', blown: '<path d="M212 126h20v36h-20zM278 126h20v36h-20zM232 130h46v28h-46z"/><path class="hot" d="M232 144h14l4 6M278 144h-14l-4-6"/>',
  res: '<path d="M206 144h20M284 144h20M226 130h58v28h-58z"/><path d="M238 130v28M250 130v28M262 130v28" class="hot"/>', lamp: '<path d="M214 144V204H304V144M296 144h8M206 144h8"/><circle cx="259" cy="204" r="15"/><path d="M248 193l22 22M270 193l-22 22"/><path d="M304 176v0M292 168h24M298 178h12"/>',
};
const END = { socket: [240, 270, 145], aa: [230, 300, 142], car: [227, 283, 98], fuse: [212, 298, 144], blown: [212, 298, 144], res: [206, 304, 144], lamp: [214, 296, 144] };

export default async function (at) {
  const s = { k: Object.hasOwn(THINGS, at ?? '') ? at : 'socket', dial: 'off', jack: 'v', swap: false };
  const el = make(`<div>${pageHead({ path: [['#tools', 'الأدوات']], title: 'كيف تقيس بالملتيميتر', desc: 'اختر ما تقيسه، ثم الوضع والمنفذ. أخطئ هنا بأمان لتعرف النتيجة.' })}<section><div class="wrap metx">
    <div class="mpic sheet"></div><div class="mside"><div class="msay" role="status"></div>
    <div class="lrow"><b>ماذا تقيس؟</b><div class="opts mt">${Object.entries(THINGS).map(([k, t]) => `<button type="button" data-k="${k}">${esc(t.n)}</button>`).join('')}</div></div>
    <div class="lrow"><b>وضع المقبض</b><div class="opts md">${DIAL.map(([k, a, t]) => `<button type="button" data-d="${k}" aria-label="${t}"><b dir="ltr">${a}</b><small>${t}</small></button>`).join('')}</div></div><div class="mj"></div>
    <button type="button" class="btn right">أرني الطريقة الصحيحة</button></div>
    <p class="hint mnote">للفهم فقط. لا تقس جهد الشبكة إلا بجهاز مصنّف CAT III وأسلاك سليمة، ومع من دربك.</p></div></section></div>`);
  const cj = choice('منفذ السلك الأحمر', [['v', 'منفذ VΩ'], ['a', 'منفذ 10A']], s.jack, v => { s.jack = v; paint(); }), cs = choice('السلكان', [['', 'عادي'], ['y', 'معكوسان']], '', v => { s.swap = !!v; paint(); });
  for (const [t, c] of [['السلك الأحمر في', cj], ['السلكان على القطعة', cs]]) { const r = make(`<div class="lrow"><b>${t}</b></div>`); r.append(c); $('.mj', el).append(r); }
  function paint(how) {
    const r = read(s.k, s.dial, s.jack, s.swap), i = DIAL.findIndex(d => d[0] === s.dial), [x1, x2, y] = END[s.k], [neg, pos] = s.swap ? [x2, x1] : [x1, x2], ang = k => (k * 60 - 90) * Math.PI / 180;
    $('.mpic', el).innerHTML = `<svg class="mmsvg" viewBox="0 0 330 290" role="img" aria-label="ملتيميتر يعرض ${esc(r.d || 'لا شيء')} ${r.u || ''}"><rect class="mb" x="14" y="12" width="150" height="250" rx="16"/><rect class="ml" x="28" y="26" width="122" height="48" rx="5"/><text class="mt1" x="${r.u ? 116 : 140}" y="59" text-anchor="end">${esc(r.d)}</text><text class="mt2" x="144" y="59" text-anchor="end">${r.u || ''}</text>
      ${DIAL.map((d, k) => `<g class="mdl${k === i ? ' on' : ''}" data-d="${d[0]}"><circle cx="${89 + 50 * Math.cos(ang(k))}" cy="${143 + 50 * Math.sin(ang(k))}" r="15"/><text x="${89 + 50 * Math.cos(ang(k))}" y="${147.5 + 50 * Math.sin(ang(k))}" text-anchor="middle">${d[1]}</text></g>`).join('')}<circle class="mk" cx="89" cy="143" r="28"/><path class="mn" d="M89 143L${89 + 24 * Math.cos(ang(i))} ${143 + 24 * Math.sin(ang(i))}"/>
      ${[['10A', 44, s.jack === 'a'], ['COM', 89, false], ['VΩ', 134, s.jack === 'v']].map(([t, x]) => `<circle class="mj1" cx="${x}" cy="238" r="8"/><text class="mjt" x="${x}" y="224" text-anchor="middle">${t}</text>`).join('')}
      <g class="mth${r.lit ? ' lit' : ''}">${PIC[s.k]}</g><path class="wb" d="M89 238V278H196V${y + 34}L${neg} ${y}"/><path class="wr" d="M${s.jack === 'a' ? 44 : 134} 238V${s.jack === 'a' ? 286 : 268}H186V74L${pos} ${y}"/>${r.st === 'bad' && s.jack === 'a' ? `<path class="spk" d="M${pos} ${y - 26}l6 16 16-6-8 14 12 10-17 1-2 17-9-14-15 8 6-16-14-9 17-3z"/>` : ''}${r.beep ? '<path class="bpw" d="M172 96q8 10 0 20M179 90q13 16 0 32"/>' : ''}</svg>`;
    $$('.mt button', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === s.k)); $$('.md button', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.d === s.dial)); cj.set(s.jack); cs.set(s.swap ? 'y' : '');
    $('.msay', el).className = 'msay ' + r.st; $('.msay', el).innerHTML = `<b>${{ ok: 'قراءة صحيحة', mid: s.dial === 'off' ? 'ابدأ' : 'قراءة مضللة', bad: 'خطأ خطير' }[r.st]}</b><p>${rich(r.say)}</p>${how ? `<p class="mhow">${rich(THINGS[s.k].how)}</p>` : ''}`;
  }
  el.addEventListener('click', e => { const g = e.target.closest('[data-k],[data-d]'); if (!g || !g.closest('.metx')) return; if (g.dataset.k) s.k = g.dataset.k; else s.dial = g.dataset.d; paint(); });
  $('.right', el).addEventListener('click', () => { [s.dial, s.jack] = THINGS[s.k].best; s.swap = false; paint(true); $('.mpic', el).scrollIntoView({ block: 'nearest' }); });
  paint();
  return { el, title: 'كيف تقيس بالملتيميتر' };
}
