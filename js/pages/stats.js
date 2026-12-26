// إحصائيات الموقع للمطور: الزوار من GoatCounter، والحسابات والاشتراكات والأرباح من Firestore.
import { $, esc, make, onLeave } from '../ui.js';
import { MORE } from '../nav.js';
import * as cloud from '../cloud.js';
import { CODE } from '../count.js';
import PLANS from '../plans.js';
import { pageHead, split, subnav } from './parts.js';
import { TITLES } from './games.js';

const day = d => d ? d.toLocaleDateString('ar', { day: 'numeric', month: 'long', calendar: 'gregory', numberingSystem: 'latn' }) : '', n = x => Number(x || 0).toLocaleString('en');
const iso = back => { const d = new Date(Date.now() - back * 864e5); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const seen = async q => { const r = await fetch(`https://${CODE}.goatcounter.com/counter/TOTAL.json${q}`); if (r.status === 404) return 0; if (!r.ok) throw 0; return +String((await r.json()).count).replace(/\D/g, ''); };
const tiles = l => `<ul class="accn">${l.map(([v, t]) => `<li><b dir="ltr">${v}</b><span>${t}</span></li>`).join('')}</ul>`;
export default async function () {
  const el = make(`<div>${pageHead({ path: [['#account', 'حسابي'], ['#admin', 'لوحة المطور']], title: 'الإحصائيات' })}${split(subnav('المزيد', MORE, 'account'), '<div class="acc adm stats" aria-live="polite"><p class="hint">جارٍ التحقق من الصلاحية…</p></div>')}</div>`), box = $('.acc', el);
  const no = t => { box.innerHTML = `<p>${t}</p><a class="btn" href="#account">حسابي</a>`; };
  async function visits() {
    const b = $('.sv', box);
    try { const [d, w, m, all] = await Promise.all([seen(`?start=${iso(0)}`), seen(`?start=${iso(6)}`), seen(`?start=${iso(29)}`), seen('')]); b.innerHTML = tiles([[n(d), 'اليوم'], [n(w), 'آخر 7 أيام'], [n(m), 'آخر 30 يومًا'], [n(all), 'منذ البداية']]) + '<p class="hint">العدد يشمل من زار دون حساب، وقد يتأخر تحديثه ساعات.</p>'; }
    catch { b.innerHTML = '<p>لم يصل عدد الزوار. افتح GoatCounter، ثم Settings، وفعّل «Allow adding visitor counts on your website»، ثم احفظ.</p>'; }
    b.append(make(`<a class="btn quiet" href="https://${CODE}.goatcounter.com" target="_blank" rel="noopener">التفاصيل في GoatCounter</a>`));
  }
  async function numbers() {
    const s = await cloud.dev.stats();
    $('.su', box).innerHTML = tiles([[n(s.all), 'حساب مسجّل'], [n(s.new7), 'جديد في 7 أيام'], [n(s.new30), 'جديد في 30 يومًا']]) + '<h3>النشطون</h3>' + tiles([[n(s.d1), 'آخر 24 ساعة'], [n(s.d7), 'آخر 7 أيام'], [n(s.d30), 'آخر 30 يومًا']]) + '<p class="hint">النشط: من فتح الموقع وهو مسجّل الدخول.</p>';
    $('.ss', box).innerHTML = tiles([[n(s.on), 'اشتراك سارٍ'], [n(s.soon), 'ينتهي خلال 7 أيام'], [n(s.over), 'انتهى']]) + '<p class="hint">يشمل الهدايا.</p>';
    $('.sm', box).innerHTML = tiles([[`${n(s.total)}$`, 'مجموع الأرباح'], [`${n(s.mon)}$`, 'هذا الشهر'], [n(s.sold), 'اشتراك مدفوع']]) + `<p class="hint">الأسعار: ${PLANS.map(p => `${p[1]} ${p[3]}$`).join('، ')}. المبلغ قبل عمولة شركة الدفع، ولا يشمل الهدايا.</p>`;
  }
  async function pays() {
    const all = await cloud.dev.pays(), ul = $('.sp', box); ul.replaceChildren(...all.map(p => {
      const li = make(`<li><p><b>${esc(p.name || p.uid)}</b><small>${PLANS.find(x => x[0] === p.plan)?.[1] || ''} · ${p.usd}$ · ${day(p.at)}</small></p><div class="row"><button class="btn quiet" type="button">احذف من الأرباح</button></div></li>`), b = $('button', li); let on = false;
      b.addEventListener('click', async () => { if (!on) { on = true; b.textContent = 'اضغط للتأكيد'; return; } b.disabled = true; try { await cloud.dev.unpay(p.id); li.remove(); await numbers(); } catch (e) { b.textContent = cloud.explain(e); } }); return li;
    })); if (!all.length) ul.innerHTML = '<li class="hint">لا مدفوعات بعد.</li>';
  }
  async function played() {
    const b = $('.sg', box), l = await cloud.dev.played(TITLES.map(x => x[0])), top = l[0]?.[1] || 1;
    b.innerHTML = l.length ? `<ol class="bars">${l.slice(0, 10).map(([id, c]) => `<li><span>${esc(TITLES.find(x => x[0] === id)[1])}</span><i style="inline-size:${Math.round(c / top * 100)}%"></i><b>${n(c)}</b></li>`).join('')}</ol>` : '<p class="hint">لا بيانات بعد.</p>';
  }
  let shown;
  const draw = async () => {
    const u = cloud.who(), k = u?.uid || ''; if (k === shown) return; shown = k; if (!u) return no('سجّل دخولك بحساب المطور أولًا.');
    try { if (!await cloud.isDev()) return no('هذه الصفحة لمطور الموقع فقط.'); } catch (e) { return no(cloud.explain(e)); }
    box.innerHTML = ['الزوار|sv', 'المستخدمون|su', 'المشتركون|ss', 'الأرباح|sm', 'أكثر الألعاب إكمالًا|sg'].map(x => { const [t, c] = x.split('|'); return `<h2>${t}</h2><div class="${c}"><p class="hint">جارٍ التحميل…</p></div>`; }).join('') + '<details class="accx"><summary>آخر المدفوعات</summary><ul class="admu sp"></ul></details><div class="row"><a class="btn quiet" href="#admin">لوحة المطور</a></div>';
    const safe = (f, ...c) => f().catch(e => { console.error(e); c.forEach(x => { $(x, box).textContent = cloud.explain(e); }); });
    visits(); safe(numbers, '.su', '.ss', '.sm'); safe(pays, '.sp'); safe(played, '.sg');
  };
  onLeave(cloud.onAccount(draw)); cloud.start().then(draw, () => no('تعذّر الاتصال بخدمة الحسابات.'));
  return { el, title: 'الإحصائيات' };
}
