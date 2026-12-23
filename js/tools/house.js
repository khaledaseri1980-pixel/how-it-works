// كهرباء بيتك: مقطع بيت تشغّل أجهزته وتتبع مسار التيار من الشبكة إليها، وتجرب الأعطال.
import { $, $$, esc, icon, make, rich } from '../ui.js';
import { pageHead } from '../pages/parts.js';
import { glyph } from '../pages/glyph.js';

const V = 230;
const LINES = { L: ['الإنارة', 10], S: ['مقابس الغرف', 20], K: ['مقابس المطبخ', 20], A: ['المكيف', 16], H: ['السخان', 20], W: ['الغسالة', 16] };
// [المعرّف، الاسم، رقمه في الدليل، القدرة، الخط، س، ص، كيف يتصل]
const DEV = [
  ['split', 'المكيف', 14, 1600, 'A', 114, 84, 'خط خاص، لأنه يعمل ساعات طويلة بتيار كبير'], ['lamp1', 'لمبة الغرفة', 20, 10, 'L', 164, 84, 'مفتاح الحائط يقطع الطور عنها'], ['charger', 'الشاحن', 22, 20, 'S', 206, 134, 'مقبس عادي'],
  ['heater', 'السخان', 13, 2000, 'H', 258, 84, 'خط خاص مع مفتاح قطبين'], ['lamp2', 'لمبة الحمام', 20, 10, 'L', 303, 84, 'مفتاحها خارج الحمام أو بعيد عن الماء'], ['washer', 'الغسالة', 8, 2100, 'W', 348, 134, 'مقبس بخط خاص وتأريض'],
  ['iron', 'المكواة', 11, 2200, 'S', 114, 296, 'مقبس عادي'], ['lamp3', 'لمبة الصالة', 20, 10, 'L', 160, 246, 'مفتاح الحائط يقطع الطور عنها'], ['vacuum', 'المكنسة', 10, 1600, 'S', 206, 296, 'مقبس عادي'],
  ['fridge', 'الثلاجة', 5, 150, 'K', 258, 296, 'مقبس المطبخ'], ['kettle', 'الغلاية', 0, 2200, 'K', 303, 296, 'مقبس المطبخ'], ['oven', 'الفرن', 2, 2800, 'K', 348, 296, 'هنا على خط المطبخ لتجرب زيادة الحمل. الأصح أن يكون له خط خاص'],
].map(([id, name, g, w, line, x, y, how]) => ({ id, name, g, w, line, x, y, how }));
const NODE = {
  net: ['شبكة الشارع', 'تصل من محول الحي بجهد ثابت تقريبًا. كل ما قبل العداد ملك لشركة الكهرباء، فلا يُلمس.'],
  meter: ['العداد', 'يضرب الجهد في التيار ويجمع الناتج مع الزمن، فيعطي الكيلوواط ساعة في الفاتورة.'],
  main: ['القاطع الرئيسي', 'يفصل البيت كله. اعرف مكانه قبل أن تحتاج إليه.'],
  rcd: ['قاطع التسرب 30 mA', 'يقارن التيار الخارج بالراجع. إذا نقص الراجع فهناك تيار يتسرب إلى الأرض، ربما عبر إنسان، فيفصل خلال أجزاء من الثانية.'],
};
const LANE = Object.fromEntries(Object.keys(LINES).map((k, i) => [k, i]));
const wire = d => { const up = d.y < 200, lane = (up ? 62 : 224) + LANE[d.line] * 3, bx = 62 + LANE[d.line] * 5; return `M${bx} 262V${lane}H${d.x + 20 + LANE[d.line]}V${d.y}`; };

export default async function () {
  const on = new Set(['fridge', 'lamp3']), off = new Set(); let fault = null, sel = null, why = '', pane = 'info';
  const el = make(`<div>${pageHead({ path: [['#tools', 'الأدوات']], title: 'كهرباء بيتك', desc: 'اضغط جهازًا لتشغيله وتتبع طريق الكهرباء إليه من الشارع.' })}<section><div class="wrap house"><div class="sheet"><svg viewBox="0 0 400 372" role="group" aria-label="مقطع بيت ولوحة قواطعه">
    <path class="roof" d="M40 52L220 10L398 52"/><path class="wall" d="M48 52H394V356H48zM48 200H394M48 214H394M100 52V200M100 214V356M246 52V200M246 214V356"/><path class="ground" d="M0 357H400"/>
    ${[['غرفة النوم', 173, 192], ['الحمام', 320, 192], ['الصالة', 173, 349], ['المطبخ', 320, 349]].map(([t, x, y]) => `<text class="room" x="${x}" y="${y}">${t}</text>`).join('')}
    <g class="pole"><path d="M10 60V150M2 70H18M4 82H16"/></g>
    <g class="hit" data-n="net" role="button" tabindex="0" aria-label="شبكة الشارع"><rect class="area" x="-4" y="52" width="40" height="96"/><text x="14" y="50">الشبكة</text></g>
    <g class="hit" data-n="meter" role="button" tabindex="0" aria-label="العداد"><rect x="1" y="292" width="38" height="38" rx="4"/><circle cx="20" cy="307" r="8"/><path d="M20 307l4-5"/><text x="20" y="326">عداد</text></g>
    <g class="board"><rect x="54" y="262" width="42" height="64" rx="3"/><text x="75" y="338">اللوحة</text></g>
    ${Object.keys(LINES).map((k, i) => `<rect class="brk" data-b="${k}" x="${58 + i * 6}" y="268" width="4.500" height="16" rx="1"/>`).join('')}<rect class="brk big" data-b="main" x="60" y="294" width="12" height="22" rx="1"/><rect class="brk big" data-b="rcd" x="78" y="294" width="12" height="22" rx="1"/>
    ${DEV.map(d => `<g class="hit dv" data-d="${d.id}" role="button" tabindex="0" aria-pressed="false" transform="translate(${d.x} ${d.y})"><rect width="42" height="42" rx="5"/><svg class="dev" x="4" y="4" width="34" height="34" viewBox="0 0 48 48">${glyph('devices', d.g).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g>`).join('')}</svg><svg class="hwire" viewBox="0 0 400 372" aria-hidden="true">${DEV.map(d => `<path data-w="${d.id}" d="${wire(d)}"/>`).join('')}<path data-w="feed" d="M10 150V300M10 326V340H56V322"/></svg></div>
    <div class="hside"><div class="hmsg" role="status"></div><div class="choice htab" role="group" aria-label="ماذا تعرض">${[['info', 'المسار'], ['board', 'القواطع'], ['try', 'جرّب عطلًا']].map(([k, t]) => `<button type="button" data-p="${k}">${t}</button>`).join('')}</div>
    <div class="hinfo" data-pane="info"></div><div class="hboard" data-pane="board">${[['main', 'الرئيسي'], ['rcd', 'التسرب 30 mA'], ...Object.entries(LINES).map(([k, [t]]) => [k, t])].map(([k, t]) => `<button type="button" role="switch" data-b="${k}"><i></i><b>${t}</b><small dir="ltr"></small></button>`).join('')}</div><div data-pane="try"><div class="row hf"><button type="button" class="btn quiet" data-f="leak">${icon('rcd')}تسرب في الغسالة</button><button type="button" class="btn quiet" data-f="short">${icon('shock')}قصر في المكواة</button><button type="button" class="btn quiet" data-f="load">${icon('mcb')}حمل زائد في المطبخ</button><button type="button" class="btn quiet" data-f="reset">${icon('reset')}ابدأ من جديد</button></div>
    <p class="hint">الجهد ${V}V والقيم تقريبية. الفصل هنا فوري للتوضيح، أما القاطع الحقيقي فيحتمل الزيادة البسيطة دقائق قبل أن يفصل. توزيع الخطوط يختلف من بيت إلى آخر.</p></div></div></div></section></div>`);
  const amps = k => DEV.filter(d => d.line === k && on.has(d.id)).reduce((s, d) => s + d.w / V, 0), dead = k => off.has('main') || off.has('rcd') || off.has(k), A = x => `${+x.toFixed(1)} A`;
  const show = k => { pane = k; $$('[data-p]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.p === k)); $$('[data-pane]', el).forEach(x => { x.hidden = x.dataset.pane !== k; }); };
  const check = () => {
    const was = off.size;
    if (fault === 'leak' && on.has('washer') && !dead('W')) { off.add('rcd'); why = 'فصل **قاطع التسرب**، فانقطع البيت كله. الغسالة سربت تيارًا إلى الأرض. لإعادته: أوقف الغسالة أولًا ثم ارفع القاطع.'; }
    if (fault === 'short' && on.has('iron') && !dead('S')) { off.add('S'); why = 'قصر في سلك المكواة: قفز التيار إلى مئات الأمبيرات ففصل **قاطع مقابس الغرف** وحده. بقية البيت يعمل.'; }
    for (const k of Object.keys(LINES)) if (!dead(k) && amps(k) > LINES[k][1]) { why = `الأجهزة العاملة على خط ${LINES[k][0]} تسحب ${A(amps(k))} والقاطع ${LINES[k][1]} A، ففصل ليحمي السلك. أطفئ جهازًا ثم ارفعه.`; off.add(k); }
    if (off.size > was) show('board');
  };
  const paint = () => {
    $$('[data-d]', el).forEach(g => { const d = DEV.find(x => x.id === g.dataset.d), live = on.has(d.id) && !dead(d.line); g.setAttribute('aria-pressed', on.has(d.id)); g.setAttribute('aria-label', `${d.name}، ${live ? 'يعمل' : on.has(d.id) ? 'مفصول' : 'مطفأ'}`); g.classList.toggle('live', live); g.classList.toggle('sel', sel === d.id); g.classList.toggle('fault', (fault === 'leak' && d.id === 'washer') || (fault === 'short' && d.id === 'iron')); const w = $(`[data-w=${d.id}]`, el); w.classList.toggle('live', live); w.classList.toggle('sel', sel === d.id); });
    $('[data-w=feed]', el).classList.toggle('live', !off.has('main') && !off.has('rcd') && Object.keys(LINES).some(k => !dead(k) && amps(k)));
    $$('.brk', el).forEach(b => b.classList.toggle('off', off.has(b.dataset.b)));
    const total = Object.keys(LINES).reduce((s, k) => s + (dead(k) ? 0 : amps(k)), 0);
    $('.hmsg', el).innerHTML = why ? `<p class="bad">${rich(why).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')}</p>` : `<p>البيت يسحب الآن <b dir="ltr">${A(total)}</b>، أي <b dir="ltr">${+(total * V / 1000).toFixed(2)} kW</b>.</p>`;
    const d = DEV.find(x => x.id === sel), n = NODE[sel];
    $('.hinfo', el).innerHTML = d ? `<h2>${esc(d.name)}</h2><p>${rich(`${d.w} W، أي ${A(d.w / V)}. ${d.how}.`)}</p><ol class="hway">${['الشبكة', 'العداد', 'القاطع الرئيسي', 'قاطع التسرب', `قاطع ${LINES[d.line][0]} ${LINES[d.line][1]}A`, d.line === 'L' ? 'المفتاح' : 'المقبس أو نقطة التوصيل', d.name].map(s => `<li>${esc(s)}</li>`).join('')}</ol><p class="lk"><a href="#library-devices-${d.g}">كيف يعمل</a></p>` : n ? `<h2>${n[0]}</h2><p>${rich(n[1])}</p>` : '<p class="hint">اضغط جهازًا أو العداد أو الشبكة في الرسم.</p>';
    const load = { main: total, rcd: total };
    $$('.hboard button', el).forEach(b => { const k = b.dataset.b, cut = off.has(k), i = load[k] ?? (dead(k) ? 0 : amps(k)), a = k === 'main' ? 63 : LINES[k]?.[1]; b.setAttribute('aria-checked', !cut); $('small', b).textContent = cut ? 'OFF' : a ? `${A(i)} / ${a} A` : A(i); });
  };
  const dev = id => { sel = id; show('info'); if (on.has(id)) on.delete(id); else { on.add(id); why = dead(DEV.find(d => d.id === id).line) ? 'الجهاز موصول لكن قاطعه مفصول. ارفعه من اللوحة.' : ''; } check(); paint(); };
  const brk = k => { if (off.has(k)) { off.delete(k); why = ''; } else { off.add(k); why = NODE[k] ? '' : `فصلت خط ${LINES[k][0]} وحده. هذا ما تفعله قبل أي صيانة عليه.`; } sel = NODE[k] ? k : sel; check(); paint(); };
  const hit = e => { const g = e.target.closest('[data-d],[data-n],[data-b]'); if (!g) return; const s = g.dataset; if (s.d) dev(s.d); else if (s.n) { sel = s.n; show('info'); paint(); } else { show('board'); brk(s.b); } };
  el.addEventListener('click', hit);
  $('svg', el).addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(e); } });
  $('.htab', el).addEventListener('click', e => { const k = e.target.closest('button')?.dataset.p; if (k) show(k); });
  $('.hf', el).addEventListener('click', e => {
    const f = e.target.closest('button')?.dataset.f; if (!f) return; off.clear(); why = ''; fault = null; on.clear(); sel = null; ['fridge', 'lamp3'].forEach(x => on.add(x));
    if (f === 'leak') { fault = f; on.add('washer'); sel = 'washer'; } if (f === 'short') { fault = f; on.add('iron'); sel = 'iron'; } if (f === 'load') { ['kettle', 'oven'].forEach(x => on.add(x)); sel = 'oven'; }
    check(); paint(); if (f !== 'reset') $('.hmsg', el).scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
  show('info'); paint();
  return { el, title: 'كهرباء بيتك' };
}
