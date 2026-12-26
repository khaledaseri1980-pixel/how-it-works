// لوحة المطور. قواعد Firestore هي التي تمنع غيره، وهذه الصفحة واجهة لها.
import { $, esc, make, onLeave } from '../ui.js';
import { MORE } from '../nav.js';
import * as cloud from '../cloud.js';
import { pageHead, split, subnav } from './parts.js';

const day = d => d ? d.toLocaleDateString('ar', { day: 'numeric', month: 'long', year: 'numeric', calendar: 'gregory', numberingSystem: 'latn' }) : '—';
export default async function () {
  const el = make(`<div>${pageHead({ path: [['#account', 'حسابي']], title: 'لوحة المطور' })}${split(subnav('المزيد', MORE, 'account'), '<div class="acc adm" aria-live="polite"><p class="hint">جارٍ التحقق من الصلاحية…</p></div>')}</div>`), box = $('.acc', el);
  const no = t => { box.innerHTML = `<p>${t}</p><a class="btn" href="#account">حسابي</a>`; };
  async function list(mail) {
    const ul = $('.admu', box), msg = $('.accmsg', box); msg.textContent = ''; ul.innerHTML = '<li class="hint">جارٍ التحميل…</li>';
    try {
      const all = await cloud.dev.users(mail); ul.replaceChildren(...all.map(card)); if (!all.length) ul.innerHTML = `<li class="hint">${mail ? 'لا يوجد حساب بهذا البريد.' : 'لا حسابات بعد.'}</li>`;
    } catch (e) { ul.replaceChildren(); msg.textContent = cloud.explain(e); }
  }
  function card(u) {
    const li = make(`<li><p><b dir="ltr">${esc(u.email || u.id)}</b>${u.sure ? '' : '<small>البريد غير مؤكد</small>'}<small>${u.games?.length || 0} لعبة · ${u.done?.length || 0} محطة · آخر حفظ ${day(u.at)}</small><small class="sub"></small></p><div class="row">${[30, 90, 365].map(d => `<button class="btn quiet" type="button" data-n="${d}">+${d === 365 ? 'سنة' : d + ' يومًا'}</button>`).join('')}<button class="btn quiet" type="button" data-x>أوقف</button></div></li>`), sub = $('.sub', li), x = $('[data-x]', li);
    const show = until => { const on = until > new Date(); sub.textContent = on ? `مشترك حتى ${day(until)}` : until ? `انتهى اشتراكه ${day(until)}` : 'بلا اشتراك'; sub.classList.toggle('good', on); x.hidden = !on; }; show(u.until);
    li.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return; const bs = li.querySelectorAll('button'); bs.forEach(q => { q.disabled = true; });
      try { if (b === x) { await cloud.dev.stop(u.id); show(null); } else show(await cloud.dev.grant(u.id, +b.dataset.n)); stats(); } catch (err) { sub.textContent = cloud.explain(err); } bs.forEach(q => { q.disabled = false; });
    });
    return li;
  }
  const stats = async () => { const [a, b] = await Promise.all([cloud.dev.count(), cloud.dev.active()]), n = box.querySelectorAll('.accn b'); n[0].textContent = a; n[1].textContent = b; };
  let shown;
  const draw = async () => {
    const u = cloud.who(), k = u?.uid || ''; if (k === shown) return; shown = k; if (!u) return no('سجّل دخولك بحساب المطور أولًا.');
    try { if (!await cloud.isDev()) return no('هذه الصفحة لمطور الموقع فقط.'); } catch (e) { return no(cloud.explain(e)); }
    box.innerHTML = '<ul class="accn"><li><b>…</b><span>حساب مسجّل</span></li><li><b>…</b><span>اشتراك سارٍ</span></li></ul><form class="row"><input type="email" dir="ltr" aria-label="ابحث بالبريد" placeholder="name@example.com"><button class="btn">ابحث</button></form><p class="accmsg" role="alert"></p><ul class="admu"></ul><p class="hint">تظهر أحدث 30 حسابًا. ابحث بالبريد كاملًا لتصل إلى غيرها.</p>';
    $('form', box).addEventListener('submit', e => { e.preventDefault(); list($('input', box).value.trim().toLowerCase()); });
    stats().catch(e => { $('.accmsg', box).textContent = cloud.explain(e); }); list();
  };
  onLeave(cloud.onAccount(draw));
  cloud.start().then(draw, () => no('تعذّر الاتصال بخدمة الحسابات.'));
  return { el, title: 'لوحة المطور' };
}
