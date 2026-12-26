// لوحة المطور. قواعد Firestore هي التي تمنع غيره، وهذه الصفحة واجهة لها.
import { $, esc, make, onLeave } from '../ui.js';
import { MORE } from '../nav.js';
import * as cloud from '../cloud.js';
import PLANS from '../plans.js';
import { pageHead, split, subnav } from './parts.js';

const KIND = { bug: 'بلاغ عن خطأ', ask: 'استفسار', idea: 'اقتراح', other: 'غير ذلك' };
const day = d => d ? d.toLocaleDateString('ar', { day: 'numeric', month: 'long', year: 'numeric', calendar: 'gregory', numberingSystem: 'latn' }) : '—';
export default async function () {
  const el = make(`<div>${pageHead({ path: [['#account', 'حسابي']], title: 'لوحة المطور' })}${split(subnav('المزيد', MORE, 'account'), '<div class="acc adm" aria-live="polite"><p class="hint">جارٍ التحقق من الصلاحية…</p></div>')}</div>`), box = $('.acc', el);
  const no = t => { box.innerHTML = `<p>${t}</p><a class="btn" href="#account">حسابي</a>`; };
  /** زر يطلب ضغطة تأكيد ثانية. */
  const sure = (b, run) => { const t = b.textContent; let on = false; b.addEventListener('click', () => { if (!on) { on = true; b.textContent = 'اضغط للتأكيد'; b.classList.add('warnbtn'); return; } on = false; b.textContent = t; b.classList.remove('warnbtn'); run(); }); b.addEventListener('blur', () => { on = false; b.textContent = t; b.classList.remove('warnbtn'); }); };
  const till = b => b.kind === 'gone' ? 'حساب محذوف' : !b.until ? 'محظور دائمًا' : b.until > new Date() ? `محظور حتى ${day(b.until)}` : 'انتهى حظره';
  async function banned() {
    const ul = $('.admu', box), msg = $('.accmsg', box); msg.textContent = ''; ul.innerHTML = '<li class="hint">جارٍ التحميل…</li>';
    try {
      const all = await cloud.dev.bans(); ul.replaceChildren(...all.map(b => {
        const li = make(`<li><p><b dir="ltr">${esc(b.email || b.id)}</b><small>${till(b)}${b.why ? ` · ${esc(b.why)}` : ''}</small><small class="sub"></small></p><div class="row"><button class="btn quiet" type="button">${b.kind === 'gone' ? 'اسمح بالدخول من جديد' : 'ارفع الحظر'}</button></div></li>`), x = $('button', li);
        x.addEventListener('click', async () => { x.disabled = true; try { await cloud.dev.unban(b.id); li.remove(); } catch (e) { $('.sub', li).textContent = cloud.explain(e); x.disabled = false; } }); return li;
      })); if (!all.length) ul.innerHTML = '<li class="hint">لا يوجد محظورون.</li>';
    } catch (e) { ul.replaceChildren(); msg.textContent = cloud.explain(e); }
  }
  async function inbox() {
    const ul = $('.admu', box), msg = $('.accmsg', box); msg.textContent = ''; ul.innerHTML = '<li class="hint">جارٍ التحميل…</li>';
    try {
      const all = (await cloud.dev.msgs()).sort((a, b) => b.open - a.open); ul.replaceChildren(...all.map(m => {
        const li = make(`<li><p><b>${esc(m.name)}</b><small>${KIND[m.kind]} · ${day(m.at)}${m.page ? ` · <a href="#${esc(m.page)}">الصفحة</a>` : ''}</small></p><p class="mtext">${esc(m.text)}</p><label>الرد<textarea maxlength="1000" rows="3">${esc(m.reply)}</textarea></label><small class="sub" role="status">${m.open ? 'رسالة جديدة' : m.reply ? 'رددت عليها' : 'أُغلقت دون رد'}</small><div class="row"><button class="btn" type="button" data-s>أرسل الرد</button><button class="btn quiet" type="button" data-k>أغلقها دون رد</button><button class="btn quiet" type="button" data-d>احذف</button></div></li>`), s = $('.sub', li);
        const go = async (r, t) => { try { await cloud.dev.answer(m.id, r); s.textContent = t; stats().catch(() => {}); } catch (e) { s.textContent = cloud.explain(e); } };
        $('[data-s]', li).addEventListener('click', () => { const r = $('textarea', li).value.trim(); r ? go(r, 'أُرسل الرد.') : s.textContent = 'اكتب الرد أولًا.'; }); $('[data-k]', li).addEventListener('click', () => go(m.reply, 'أُغلقت.'));
        sure($('[data-d]', li), async () => { try { await cloud.dev.drop(m.id); li.remove(); stats().catch(() => {}); } catch (e) { s.textContent = cloud.explain(e); } }); return li;
      })); if (!all.length) ul.innerHTML = '<li class="hint">لا رسائل بعد.</li>';
    } catch (e) { ul.replaceChildren(); msg.textContent = cloud.explain(e); }
  }
  async function list(mail) {
    const ul = $('.admu', box), msg = $('.accmsg', box); msg.textContent = ''; ul.innerHTML = '<li class="hint">جارٍ التحميل…</li>';
    try {
      const all = await cloud.dev.users(mail); ul.replaceChildren(...all.map(card)); if (!all.length) ul.innerHTML = `<li class="hint">${mail ? 'لا يوجد حساب بهذا الاسم أو البريد.' : 'لا حسابات بعد.'}</li>`;
    } catch (e) { ul.replaceChildren(); msg.textContent = cloud.explain(e); }
  }
  function card(u) {
    const li = make(`<li><p>${u.name ? `<b>${esc(u.name)}</b>` : '<small>لم يختر اسمًا بعد</small>'}<b dir="ltr">${esc(u.email || u.id)}</b>${u.sure ? '' : '<small>البريد غير مؤكد</small>'}<small>${u.games?.length || 0} لعبة · ${u.done?.length || 0} محطة · آخر حفظ ${day(u.at)}</small><small class="sub"></small></p><p class="hint">دفع اشتراكًا (يُحسب في الأرباح):</p><div class="row">${PLANS.map(([id, t, , usd]) => `<button class="btn quiet" type="button" data-p="${id}">${t} · ${usd}$</button>`).join('')}<button class="btn quiet" type="button" data-x>أوقف</button></div><p class="hint">هدية مجانية:</p><form class="row gift"><input type="number" min="1" max="3650" step="1" inputmode="numeric" aria-label="عدد الأيام" placeholder="عدد الأيام"><button class="btn hot">أهدِ بريميوم</button></form>${u.id === cloud.dev.me() ? '' : `<details class="accx"><summary>إدارة الحساب</summary><div class="admg"><label>مدة الحظر<select><option value="1">يوم</option><option value="7">7 أيام</option><option value="30">30 يومًا</option><option value="0">دائم</option></select></label><label>السبب (يراه اللاعب)<input type="text" maxlength="200"></label><div class="row"><button class="btn quiet" type="button" data-b>احظر</button><button class="btn quiet" type="button" data-u hidden>ارفع الحظر</button></div><div class="row"><button class="btn quiet" type="button" data-r>صفّر التقدّم</button><button class="btn quiet" type="button" data-d>احذف الحساب</button></div><p class="banmsg" role="status"></p></div></details>`}</li>`), sub = $('.sub', li), x = $('[data-x]', li);
    const show = until => { const on = until > new Date(); sub.textContent = on ? `مشترك حتى ${day(until)}` : until ? `انتهى اشتراكه ${day(until)}` : 'بلا اشتراك'; sub.classList.toggle('good', on); x.hidden = !on; }; show(u.until);
    if ($('details', li)) {
      const m = $('.banmsg', li), ub = $('[data-u]', li), mark = b => { const on = b && (!b.until || b.until > new Date()); m.textContent = on ? till(b) : ''; ub.hidden = !on; };
      const act = async (f, t) => { m.textContent = 'جارٍ التنفيذ…'; try { await f(); if (t) m.textContent = t; } catch (e) { m.textContent = cloud.explain(e); } };
      mark(u.ban); if (!ub.hidden) $('details', li).open = true;
      sure($('[data-b]', li), () => act(async () => mark(await cloud.dev.ban(u, +$('select', li).value, $('input', li).value.trim()))));
      ub.addEventListener('click', () => act(async () => { await cloud.dev.unban(u.id); mark(null); }, 'رُفع الحظر.'));
      sure($('[data-r]', li), () => act(() => cloud.dev.reset(u.id), 'صُفّر التقدّم. يختفي من جهازه عند فتحه الموقع.'));
      sure($('[data-d]', li), () => act(async () => { await cloud.dev.remove(u); li.innerHTML = '<p>حُذف الحساب وبياناته.</p>'; stats().catch(() => {}); }));
    }
    li.querySelectorAll('[data-p]').forEach(b => sure(b, async () => { b.disabled = true; try { show(await cloud.dev.paid(u, b.dataset.p)); stats().catch(() => {}); } catch (e) { sub.textContent = cloud.explain(e); } b.disabled = false; }));
    $('.gift', li).addEventListener('submit', async e => { e.preventDefault(); const n = $('.gift input', li), d = Math.floor(+n.value), b = $('.gift .btn', li); if (!(d >= 1 && d <= 3650)) { sub.textContent = 'اكتب عدد أيام من 1 إلى 3650.'; return; } b.disabled = true; try { show(await cloud.dev.grant(u.id, d)); n.value = ''; stats().catch(() => {}); } catch (x) { sub.textContent = cloud.explain(x); } b.disabled = false; });
    li.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (b !== x) return; const bs = li.querySelectorAll('button'); bs.forEach(q => { q.disabled = true; });
      try { if (b === x) { await cloud.dev.stop(u.id); show(null); stats(); } } catch (err) { sub.textContent = cloud.explain(err); } bs.forEach(q => { q.disabled = false; });
    });
    return li;
  }
  const stats = async () => { const [a, b, c] = await Promise.all([cloud.dev.count(), cloud.dev.active(), cloud.dev.fresh().catch(() => '—')]), n = box.querySelectorAll('.accn b'); n[0].textContent = a; n[1].textContent = b; n[2].textContent = c; };
  let shown;
  const draw = async () => {
    const u = cloud.who(), k = u?.uid || ''; if (k === shown) return; shown = k; if (!u) return no('سجّل دخولك بحساب المطور أولًا.');
    try { if (!await cloud.isDev()) return no('هذه الصفحة لمطور الموقع فقط.'); } catch (e) { return no(cloud.explain(e)); }
    box.innerHTML = '<ul class="accn"><li><b>…</b><span>حساب مسجّل</span></li><li><b>…</b><span>اشتراك سارٍ</span></li><li><b>…</b><span>رسالة جديدة</span></li></ul><form class="row"><input type="text" name="q" autocapitalize="none" aria-label="ابحث باسم المستخدم أو البريد" placeholder="اسم المستخدم أو البريد"><button class="btn">ابحث</button></form><div class="row"><a class="btn hot" href="#stats">الإحصائيات</a><button class="btn quiet" type="button" data-all>كل الحسابات</button><button class="btn quiet" type="button" data-in>الرسائل</button><button class="btn quiet" type="button" data-ban>المحظورون والمحذوفون</button></div><p class="accmsg" role="alert"></p><ul class="admu"></ul><p class="hint">تظهر أحدث 30 حسابًا. ابحث بالاسم أو البريد كاملًا لتصل إلى غيرها.</p>';
    $('form', box).addEventListener('submit', e => { e.preventDefault(); list($('input', box).value.trim().toLowerCase()); });
    $('[data-all]', box).addEventListener('click', () => { $('input', box).value = ''; list(); }); $('[data-ban]', box).addEventListener('click', banned); $('[data-in]', box).addEventListener('click', inbox);
    stats().catch(e => { $('.accmsg', box).textContent = cloud.explain(e); }); list();
  };
  onLeave(cloud.onAccount(draw));
  cloud.start().then(draw, () => no('تعذّر الاتصال بخدمة الحسابات.'));
  return { el, title: 'لوحة المطور' };
}
