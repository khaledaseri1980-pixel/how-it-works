// مشاريع التحكم: قائمة المشاريع، وصفحة لكل مشروع فيها المخطط الحي والآلة ودائرة القدرة ومخطط الزمن.
import { $, $$, choice, esc, icon, make, rich } from '../ui.js';
import { pageHead } from '../pages/parts.js';
import { chips } from '../pages/glyph.js';
import { realBox } from '../visuals/real.js';
import { CONTROL, GROUPS, ORDER, SRC } from './control-data.js';
import { chart, ladder, nema, plc, plcTable, powerMap } from './ladder.js';
import { Sim, isOut, live } from './relay.js';

const T = 'مشاريع التحكم', path = [['#lab', 'المختبر']];
const KIND = { K: 'كونتاكتور أو مرحل', T: 'مؤقت', C: 'عدّاد', S: 'ضاغط', Q: 'مفتاح نهاية مشوار', B: 'حساس', L: 'عوامة', P: 'مفتاح يثبت على وضعه', H: 'لمبة بيان', Y: 'صمام كهربائي', F: 'حماية حرارية', M: 'محرك' };
const MANY = { K: 'كونتاكتورات ومرحلات', C: 'عدّادات', T: 'مؤقتات', S: 'ضواغط', Q: 'مفاتيح نهاية مشوار', B: 'حساسات', L: 'عوامات', P: 'مفاتيح', H: 'لمبات بيان', Y: 'صمامات كهربائية', F: 'حمايات حرارية', M: 'محركات' };
/** وظيفة كل نوع واستخدامه، تحت قائمة القطع. */
const JOB = { K: 'يصل التيار الكبير أو يفصله حين يعمل ملفه، ولا يمر تيار المحرك في الزر.', T: 'يؤخر التشغيل أو الفصل مدة تضبطها.', C: 'يعد النبضات ويأمر عند الرقم المطلوب.', S: 'أمر من يدك: تشغيل أو إيقاف.', Q: 'تضغطه الآلة حين تصل إلى آخر حركتها فتقف.', B: 'يخبر الدائرة بشيء حدث: علبة وصلت، أو حرارة ارتفعت.', L: 'تعرف مستوى الماء.', P: 'يبقى على وضعه بعد أن ترفع يدك.', H: 'تخبرك بحال الآلة من بعيد.', Y: 'يفتح طريق الماء أو الهواء بإشارة.', F: 'تفصل المحرك قبل أن يحترق.', M: 'يحول الكهرباء إلى حركة.' };
let style = 'iec';

/** قائمة القطع تُحسب من المخطط نفسه، فلا تخالفه. */
export function parts(def) {
  const s = new Sim(def), names = new Set([...s.main, ...s.rungs.flatMap(r => r.path)].flat(2).map(k => k.n).concat(s.outs)), by = {};
  for (const n of names) { const k = n === 'F1' ? '' : n === 'SE' ? 'E' : n[0]; if (k) (by[k] ??= []).push(n); }
  def.loads.forEach(l => { if (l[1][0] === 'M' && !by.M?.includes(l[1])) (by.M ??= []).push(l[1]); });
  const two = { K: 'كونتاكتوران أو مرحلان', T: 'مؤقتان', C: 'عدّادان', S: 'ضاغطان', Q: 'مفتاحا نهاية مشوار', B: 'حساسان', L: 'عوامتان', H: 'لمبتا بيان', Y: 'صمامان كهربائيان', F: 'حمايتان حراريتان', M: 'محركان' };
  return ['قاطع لدائرة التحكم (F1): يفصلها عند القصر.', ...(by.E ? ['زر طوارئ يثبت عند الضغط (SE): يوقف كل شيء في لحظة.'] : []), ...Object.keys(KIND).filter(k => by[k]).map(k => `${by[k].length === 1 ? KIND[k] : by[k].length === 2 && two[k] ? two[k] : `${by[k].length} ${MANY[k]}`} (${by[k].sort().join('، ')}): ${JOB[k]}`)];
}
const card = (x, i) => `<a class="ctl" href="#control-${x.id}"><img src="img/real/k-${x.id}.webp" alt="" width="320" height="220" loading="lazy"><b>${esc(x.t)}</b><small>${esc(x.d)}</small></a>`;

export default async function (id) {
  if (!id) {
    const el = make(`<div>${pageHead({ path, title: T, desc: 'دوائر كونتاكتورات ومؤقتات وحساسات تشغّلها هنا بلا خطر: المخطط، والآلة ثري دي، ودائرة القدرة، ومخطط الزمن.' })}<section><div class="wrap ctlx"></div></section></div>`);
    $('.ctlx', el).append(chips('أنواع المشاريع', ORDER.map(k => [GROUPS[k], CONTROL.filter(x => x.g === k)]), 'ctls', card, 'control'));
    return { el, title: T };
  }
  const at = CONTROL.findIndex(x => x.id === id), x = CONTROL[at], nx = CONTROL[at + 1]; if (!x) throw new Error('هذا المشروع غير موجود.');
  const s = new Sim(x), auto = new Set(x.auto || []);
  const begin = () => s.begin(); begin();
  const field = [...new Set([...s.main, ...s.rungs.flatMap(r => r.path)].flat(2).map(k => k.n))].filter(n => !isOut(n) && n !== 'F1'), stop = n => /^S0|^SE/.test(n) || (x.names[n] || '').startsWith('إيقاف');
  const push = field.filter(n => /^S\d/.test(n)), keep = field.filter(n => !/^S\d/.test(n) && !auto.has(n)), nm = n => x.names[n] || (n[0] === 'F' ? 'سخونة المحرك' : '');
  const el = make(`<div>${pageHead({ path: [...path, ['#control', T]], title: x.t, desc: x.d })}<section><div class="wrap ctlp">
    <aside class="safety">${icon('safety')}<div><h3>للتعلم هنا، لا للتوصيل في البيت</h3><p>${rich(x.warn || 'هذه الدوائر تعمل بجهد 220 فولت وثلاثة أطوار. تنفيذها عمل فني مرخص، والقاطع مفصول ومقفل.')}</p></div></aside>
    <div class="ctlstage"><div class="lscroll sheet" tabindex="0" role="region" aria-label="دائرة التحكم"></div><div class="lside"><button type="button" class="btn quiet lzoom" aria-pressed="false">كبّر المخطط</button><p class="lsay" role="status"></p><p class="linfo" role="status" hidden></p><div class="lbtns">${push.map(n => `<button type="button" class="pb ${stop(n) ? 'r' : 'g'}" data-hold="${n}"><b>${n}</b>${esc(nm(n))}</button>`).join('')}${x.both ? `<button type="button" class="pb b" data-both>اضغط الاثنين معًا</button>` : ''}</div>
      <div class="ltogs">${keep.map(n => `<button type="button" data-tog="${n}">${esc(nm(n))} <b>${n}</b></button>`).join('')}${Object.entries(x.tog || {}).map(([k, t]) => `<button type="button" data-w="${k}">${esc(t)}</button>`).join('')}<button type="button" class="lreset">ابدأ من جديد</button></div>
      <p class="hint">المس أي جزء من المخطط: الأزرار والحمايات تعمل، والبقية تعرّفك بنفسها. البرتقالي سلك فيه جهد، والمتحرك يمر فيه تيار.</p></div></div>
    <div class="lstyle"></div><div class="lplc" hidden></div><div class="l3d"></div>
    <div class="ltwo"><div><h2>مخطط الزمن</h2><p class="hint">خط مرتفع يعني أن الملف يعمل. يعرض آخر 24 ثانية.</p><div class="lscroll sheet lchart"></div></div>${x.loads.some(l => l[1]) || x.power ? '<div><h2>دائرة القدرة</h2><p class="hint">يمر فيها تيار المحرك. تتحرك مع المخطط.</p><div class="lscroll sheet lpower"></div></div>' : ''}</div>
    <div class="ltwo"><div><h2>كيف تعمل</h2><ol class="why">${x.how.map(t => `<li><span>${rich(t)}</span></li>`).join('')}</ol></div><div><h2>جرّب</h2><ul class="ltry">${x.test.map(t => `<li>${rich(t)}</li>`).join('')}</ul><h2>أين تجدها</h2><p>${rich(x.use)}</p>${x.real ? `<h2>في الواقع</h2><p>${rich(x.real)}</p>` : ''}</div></div>
    <div class="qa"><details><summary><b>القطع المطلوبة</b></summary><ul>${parts(x).map(p => `<li>${rich(p)}</li>`).join('')}</ul></details>${x.fix.map(([q, a]) => `<details><summary><b>${esc(q)}؟</b></summary><p>${rich(a)}</p></details>`).join('')}
      <details><summary><b>كيف أقرأ هذا المخطط؟</b></summary><ul><li>كل عمود طريق للتيار من L1 إلى N، ورقمه في الأسفل.</li><li>المخطط الطويل ينقسم على الجوال أوراقًا. الخط A في كل ورقة هو نفسه A في الأولى.</li><li>التماس المفتوح أصلًا 13-14 يُغلق حين يعمل ملفه، والمغلق أصلًا 21-22 ينفتح.</li><li>95-96 تماس الحماية الحرارية الذي يفصل، و97-98 الذي يضيء لمبة العطل.</li><li>التماس الذي بجانبه قوس يتأخر بحسب المؤقت.</li><li>الملف والتماس اللذان لهما الاسم نفسه جهاز واحد، ولو تباعدا في الرسم.</li><li>السلّم الأمريكي NEMA: الطرق أفقية، والتماس خطان متوازيان، والملف دائرة. TC يعني يُغلق بعد مدة، وTO ينفتح بعد مدة، وOL حماية حرارية.</li></ul></details></div>
    <p class="pnext">${x.id === 'stardelta' ? '<a class="btn quiet" href="#star-delta">توصيل علبة المحرك</a>' : ''}<a class="btn quiet" href="#control">كل المشاريع</a>${nx ? `<a class="btn" href="#control-${nx.id}">التالي: ${esc(nx.t)}</a>` : ''}</p>
    <details class="refs"><summary>المراجع</summary><ul>${SRC.map(([a, u]) => `<li><a href="${u}" target="_blank" rel="noopener"><bdi>${a}</bdi></a></li>`).join('')}</ul></details></div></section></div>`);
  const host = $('.ctlstage .lscroll', el), say = $('.lsay', el); let sig = '', said = '', held = null, sel = '';
  // لمس أي رمز: ما هو، وحاله الآن، وأين بقية تماساته
  const mark = () => $$('[data-d]', host).forEach(g => g.classList.toggle('sel', g.dataset.d === sel));
  const tell = () => {
    const box = $('.linfo', el), n = sel; box.hidden = !n; if (!n) return; mark();
    const own = s.rungs.find(r => r.outs.includes(n)), load = x.loads.find(l => l[0].split('/').includes(n)), what = n === 'F1' ? 'قاطع دائرة التحكم' : n === 'SE' ? 'زر طوارئ' : KIND[n[0]], name = nm(n) || load?.[2] || own?.cap || '';
    const now = n[0] === 'F' ? (s.dev[n] ? 'فصل الآن' : 'سليم') : n[0] === 'T' && s.left(n) > 0 ? 'يعد الآن' : own ? (s.out[n] ? 'يعمل الآن' : 'لا يعمل') : s.dev[n] ? 'مُفعّل الآن' : 'على وضعه الطبيعي';
    const many = $$(`.lc[data-d="${n}"]`, host).length; box.innerHTML = `<b dir="ltr">${n}</b> ${esc(what)}${name && name !== what ? `: ${esc(name)}` : ''}. ${now}.${many > 1 || (own && many) ? ` المظلل كله جهاز واحد${own ? '، وتماساته تتحرك مع ملفه' : ''}.` : ''}`;
  };
  const status = () => {
    const f = Object.keys(s.dev).filter(n => /^F\d/.test(n) && s.dev[n]), t = s.outs.filter(n => n[0] === 'T' && s.left(n) > 0).map(n => `${n} يعد: بقي ${Math.ceil(s.left(n))} ث`), on = x.loads.filter(l => l[0].split('/').some(k => s.out[k])).map(l => l[2]), y = s.outs.filter(n => n[0] === 'Y' && s.out[n]).map(n => x.names[n] || (n === 'Y1' ? 'صمام الملء' : 'صمام التفريغ'));
    const top = s.outs.filter(n => n[0] === 'C').sort((a, b) => x.counters[b] - x.counters[a])[0], count = top ? `. العدّاد ${s.cnt[top] || 0} من ${x.counters[top]}` : '';   // العدّادات المتتابعة رقمها واحد
    const lamps = x.lampsMain ? s.outs.filter(n => n[0] === 'H' && s.out[n]).map(n => s.rungs.find(r => r.outs.includes(n)).cap) : [];
    return `${f.length ? `فصلت الحماية ${f.join(' و')}. أعد ضبطها لتكمل. ` : ''}${s.dev.SE ? 'زر الطوارئ مضغوط. ' : ''}${[...on, ...y, ...lamps].length ? 'يعمل الآن: ' + [...on, ...y, ...lamps].join('، ') : 'لا شيء يعمل'}${count}${t.length ? '. ' + t.join('، ') : ''}`;
  };
  const paint = force => {
    const k = s.key() + style; if (force || k !== sig) {
      sig = k; const f = host.contains(document.activeElement) && document.activeElement.dataset.d; host.innerHTML = ({ iec: ladder, nema, plc })[style](s); if (f) $(`[data-d="${f}"]`, host)?.focus({ preventScroll: true }); tell();
      if ($('.lpower', el)) $('.lpower', el).innerHTML = powerMap(s);
      $$('[data-hold]', el).forEach(b => b.classList.toggle('in', !!s.dev[b.dataset.hold])); $$('[data-tog]', el).forEach(b => b.setAttribute('aria-pressed', !!s.dev[b.dataset.tog])); $$('[data-w]', el).forEach(b => b.setAttribute('aria-pressed', !!s.w[b.dataset.w]));
    }
    const m = status(); if (m !== said) say.textContent = said = m;
  };
  // ضغطة قصيرة تبقى لحظة حتى يلتقطها الملف
  const down = l => { up(); held = l; for (const n of l) s.dev[n] = true; s.step(0.02); paint(); }, up = () => { if (!held) return; const l = held; held = null; setTimeout(() => { if (!held?.some(n => l.includes(n))) for (const n of l) s.dev[n] = false; }, 180); };
  const flip = n => { if (auto.has(n)) { say.textContent = said = `${n} ${nm(n)}: تحركه الآلة بنفسها.`; return; } s.dev[n] = !s.dev[n]; paint(); };
  const touch = n => /^S\d/.test(n) ? (down([n]), up()) : flip(n);
  const hit = e => { const b = e.target.closest('[data-hold],[data-both]'), g = e.target.closest('.field'); return b ? (b.dataset.hold ? [b.dataset.hold] : x.both) : g && /^S\d/.test(g.dataset.d) ? [g.dataset.d] : null; };
  el.addEventListener('pointerdown', e => { const l = hit(e); if (l) down(l); });
  for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, up); el.addEventListener('pointerleave', up);
  el.addEventListener('contextmenu', e => { if (hit(e)) e.preventDefault(); });
  el.addEventListener('keydown', e => { if ((e.key !== ' ' && e.key !== 'Enter') || e.repeat) return; const l = hit(e), g = e.target.closest('.field'); if (l) { e.preventDefault(); down(l); } else if (g) { e.preventDefault(); flip(g.dataset.d); } });
  el.addEventListener('keyup', up);
  $('.lzoom', el).addEventListener('click', e => { const z = host.classList.toggle('zoom'); e.target.textContent = z ? 'أظهره كاملًا' : 'كبّر المخطط'; e.target.setAttribute('aria-pressed', z); });
  el.addEventListener('click', e => {
    const d = e.target.closest('.ctlstage [data-d]'); if (d) { sel = d.dataset.d; tell(); }
    const b = e.target.closest('[data-tog],[data-w],.lreset'), g = e.target.closest('.field');
    if (b?.dataset.tog) flip(b.dataset.tog); else if (b?.dataset.w) { s.w[b.dataset.w] = s.w[b.dataset.w] ? 0 : 1; paint(true); } else if (b) { s.reset(); begin(); paint(true); } else if (g && !/^S\d/.test(g.dataset.d)) flip(g.dataset.d);
  });
  const tab = () => `<div class="scroll"><table class="cmp"><thead><tr><th scope="col">العنوان</th><th scope="col">الجهاز</th><th scope="col">وظيفته</th><th scope="col">التوصيل</th></tr></thead><tbody>${plcTable(s).map(([a, n, t, w]) => `<tr><th scope="row">${a}</th><td>${n}</td><td>${esc(t)}</td><td>${w}</td></tr>`).join('')}</tbody></table></div>`;
  const extra = () => { const b = $('.lplc', el); b.hidden = style !== 'plc'; if (style === 'plc') b.innerHTML = `<p>الدائرة نفسها برنامجًا في <a href="#topic-plc">PLC</a>: الأزرار تدخل على عناوين I، والكونتاكتورات واللمبات تخرج من Q، والمرحلات المساعدة تصير ذاكرة M بلا قطعة حقيقية.</p>${tab()}<p class="hint">زر الإيقاف والحماية يوصلان NC، فيقرأ المتحكم 1 وهما سليمان. لذلك تراهما في البرنامج تماسًا مفتوحًا، ولو انقطع سلكهما وقفت الآلة. زر الطوارئ والقفل بين كونتاكتورين يبقيان بأسلاك حقيقية أيضًا، ولا يُكتفى بالبرنامج.</p>`; }; extra();
  const c = choice('أسلوب الرسم', [['iec', 'IEC رأسي'], ['nema', 'السلّم الأمريكي'], ['plc', 'برنامج PLC']], style, v => { style = v; paint(true); extra(); }); $('.lstyle', el).append(make('<b>أسلوب الرسم</b>'), c);
  $('.l3d', el).replaceWith(Object.assign(realBox('k-' + x.id, 'الآلة ثري دي')));
  live.sim = s; live.touch = touch;
  const was = {}; const log = () => { for (const n of s.outs) if (!!s.out[n] !== !!was[n]) { was[n] = !!s.out[n]; s.hist.push([s.t, n, was[n]]); } if (s.hist.length > 600) s.hist.splice(0, 200); };
  let last = 0, k = 0, inDom = false;
  const frame = now => {
    if (el.isConnected) inDom = true; else if (inDom) { if (live.sim === s) live.sim = null; return; }
    requestAnimationFrame(frame); const dt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
    for (let r = dt; r > 0.001; r -= 0.02) { s.step(Math.min(r, 0.02)); log(); }
    paint(); if (k++ % 10 === 0) $('.lchart', el).innerHTML = chart(s);
  };
  // الورقة تعرض المخطط بالأسلوبين، بلا أزرار
  // ومخطط الزمن لتشغيلة كاملة، لا للحظة الطباعة
  const demo = () => { const d = new Sim(x).begin(), st = {}, go = x.names.S1 ? 'S1' : x.names.P1 ? 'P1' : ''; d.hist = []; if (!go) return ''; const note = () => { for (const n of d.outs) if (!!d.out[n] !== !!st[n]) { st[n] = !!d.out[n]; d.hist.push([d.t, n, st[n]]); } }; for (let i = 0; i < 1200; i++) { if (i === 50) d.dev[go] = true; if (i === 65 && go === 'S1') d.dev[go] = false; d.step(0.02); note(); } return d.hist.length > 1 ? `<h2>مخطط الزمن بعد ${go === 'S1' ? 'الضغط على' : 'تشغيل'} ${go}</h2>${chart(d)}` : ''; };
  el.forPrint = copy => { const tc = $('.lchart', copy).parentElement, dm = demo(); if (dm) tc.innerHTML = `<div class="lscroll">${dm}</div>`; const two = make('<div></div>'); for (const [t, f] of [['دائرة التحكم بأسلوب IEC', ladder], ['الدائرة نفسها بالسلّم الأمريكي', nema], ['الدائرة نفسها برنامج PLC', plc]]) two.append(make(`<div class="lscroll sheet"><h2>${t}</h2>${f(s)}</div>`)); two.append(make(`<div>${tab()}</div>`)); $$('.ladder', two).forEach(v => { const [, , w, h] = v.getAttribute('viewBox').split(' ').map(Number); if (h > w * 1.05) v.classList.add('tall'); }); $('.ctlstage', copy).replaceWith(two); $('.lplc', copy)?.remove(); $$('.lstyle,.real,.ltwo .hint', copy).forEach(x => x.remove()); };
  paint(true); $('.lchart', el).innerHTML = chart(s); requestAnimationFrame(frame);
  return { el, title: x.t };
}
