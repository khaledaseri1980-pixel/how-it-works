// حسابي: الدخول، وحالة حفظ التقدّم، والخروج، والحذف.
import { $, esc, icon, make, onLeave } from '../ui.js';
import { MORE } from '../nav.js';
import { store } from '../store.js';
import * as cloud from '../cloud.js';
import { live } from '../live.js';
import { pageHead, split, subnav } from './parts.js';

export default async function () {
  const el = make(`<div>${pageHead({ path: [['#more', 'المزيد']], title: 'حسابي', desc: 'الحساب اختياري. كل ما في الموقع يعمل دونه، وفائدته أن يبقى تقدّمك محفوظًا بين أجهزتك.' })}${split(subnav('المزيد', MORE, 'account'), '<div class="acc" aria-live="polite"><p class="hint">جارٍ التحميل…</p></div>')}</div>`), box = $('.acc', el);
  let mode = 'in', shown;
  const say = (t, ok) => { const p = $('.accmsg', box); if (p) { p.textContent = t || ''; p.classList.toggle('good', !!ok); } };
  const run = async (b, f, done) => { say(''); b.disabled = true; try { await f(); if (done) say(done, true); } catch (e) { if (e?.name === 'TypeError') console.error(e); say(cloud.explain(e)); } finally { b.disabled = false; } };

  function guest() {
    const shut = !live().join; if (shut) mode = 'in'; const up = mode === 'up';
    box.innerHTML = `<button class="btn quiet wide" type="button" data-g><svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M17.640 9.200c0-.640-.060-1.250-.160-1.840H9v3.480h4.840a4.140 4.140 0 0 1-1.800 2.720v2.260h2.920c1.700-1.570 2.680-3.880 2.680-6.620z"/><path fill="#34A853" d="M9 18c2.430 0 4.470-.800 5.960-2.180l-2.920-2.260c-.800.540-1.840.860-3.040.860-2.340 0-4.330-1.580-5.040-3.710H.960v2.330A9 9 0 0 0 9 18z"/><path fill="#FBBC05" d="M3.960 10.710a5.400 5.400 0 0 1 0-3.420V4.960H.960a9 9 0 0 0 0 8.080z"/><path fill="#EA4335" d="M9 3.580c1.320 0 2.500.450 3.440 1.350l2.580-2.590A9 9 0 0 0 .960 4.960l3 2.330C4.670 5.160 6.660 3.580 9 3.580z"/></svg>المتابعة بحساب Google</button>
      <p class="or">أو بالبريد</p>
      <form novalidate><label>البريد الإلكتروني<input type="email" name="email" autocomplete="email" dir="ltr" required></label><label>كلمة المرور<input type="password" name="password" autocomplete="${up ? 'new-password' : 'current-password'}" dir="ltr" minlength="8" required></label>
      <button class="btn hot wide">${up ? 'أنشئ الحساب' : 'دخول'}</button></form><p class="accmsg" role="alert"></p>
      ${shut ? '<p class="hint">إنشاء الحسابات الجديدة متوقف مؤقتًا. الدخول بحساب موجود يعمل.</p>' : ''}<div class="row">${shut ? '' : `<button class="btn quiet" type="button" data-m>${up ? 'لدي حساب' : 'حساب جديد'}</button>`}${up ? '' : '<button class="btn quiet" type="button" data-f>نسيت كلمة المرور</button>'}</div>
      <p class="hint">يُحفظ في حسابك: بريدك، واسم المستخدم، والمفضلة، والمراحل والمحطات التي أنهيتها. التفاصيل في <a href="#privacy">سياسة الخصوصية</a>.</p>`;
    const f = $('form', box), mail = () => f.email.value.trim();
    $('[data-g]', box).addEventListener('click', e => run(e.currentTarget, cloud.google));
    $('[data-m]', box)?.addEventListener('click', () => { const m = mail(); mode = up ? 'in' : 'up'; guest(); $('form', box).email.value = m; });
    $('[data-f]', box)?.addEventListener('click', e => run(e.currentTarget, () => cloud.forgot(mail()), 'إن كان للبريد حساب، فستصلك رسالة لتغيير كلمة المرور. راجع البريد غير المرغوب أيضًا.'));
    f.addEventListener('submit', e => { e.preventDefault(); if (up && f.password.value.length < 8) return say('اكتب كلمة مرور من 8 أحرف أو أكثر.'); run($('.hot', f), () => (up ? cloud.join : cloud.enter)(mail(), f.password.value)); });
  }

  function naming(u) {
    box.innerHTML = `<h2>اختر اسم المستخدم</h2><p>خطوة أخيرة لإكمال حسابك <b dir="ltr">${esc(u.email || '')}</b>. به يعرفك مطور الموقع، ولا يمكن تغييره لاحقًا.</p>
      <form novalidate><label>اسم المستخدم<input type="text" name="nick" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" required></label><button class="btn hot wide">احفظ الاسم</button></form><p class="accmsg" role="alert"></p>
      <p class="hint">من 3 إلى 20 حرفًا: عربية أو إنجليزية وأرقام و _ بلا مسافات. لا تكتب رقم جوالك.</p><div class="row"><button class="btn quiet" type="button" data-o>تسجيل الخروج</button></div>`;
    $('form', box).addEventListener('submit', e => { e.preventDefault(); run($('.hot', box), () => cloud.setName(e.target.nick.value)); });
    $('[data-o]', box).addEventListener('click', e => run(e.currentTarget, cloud.leave));
  }

  function member(u) {
    const p = store.progress(), num = (n, t) => `<li><b>${n}</b><span>${t}</span></li>`;
    box.innerHTML = `<div class="accid"><span class="gic">${icon('account')}</span><p><b class="nick"></b><b dir="ltr">${esc(u.email || '')}</b><small class="good prem"></small><small class="saved"></small></p></div><div class="letter" hidden></div>
      <ul class="accn">${num(p.games.length, 'لعبة أنهيتها')}${num(p.done.length, 'محطة أنهيتها')}${num(p.fav.length, 'في المفضلة')}</ul><p class="accmsg" role="alert"></p>
      <div class="row"><button class="btn quiet" type="button" data-s>احفظ الآن</button><button class="btn quiet" type="button" data-o>تسجيل الخروج</button><a class="btn hot" href="#admin" hidden>لوحة المطور</a></div>
      <form class="row gift code"><input type="text" maxlength="20" dir="ltr" autocapitalize="none" autocomplete="off" spellcheck="false" aria-label="كود الهدية" placeholder="كود الهدية"><button class="btn quiet">فعّل الكود</button></form>
      <p class="hint">عند الخروج يُزال تقدّمك من هذا الجهاز، ويبقى في حسابك.</p>
      <details class="accx"><summary>معرّف الحساب وحذفه</summary><p>معرّف حسابك: <code dir="ltr">${esc(u.uid)}</code> <button class="btn quiet" type="button" data-c>نسخ</button></p>
      <p>الحذف يمسح بريدك وتقدّمك من خادمنا نهائيًا، ويبقى التقدّم الموجود على هذا الجهاز.</p>${cloud.hasPassword() ? '<label>كلمة المرور للتأكيد<input type="password" autocomplete="current-password" dir="ltr"></label>' : ''}<div class="row"><button class="btn quiet warnbtn" type="button" data-d>احذف حسابي</button></div></details>`;
    $('[data-s]', box).addEventListener('click', e => run(e.currentTarget, cloud.sync, 'حُفظ تقدّمك.'));
    let force = false; const o = $('[data-o]', box);
    o.addEventListener('click', () => run(o, () => cloud.leave(force).catch(e => { force = true; o.textContent = 'اخرج دون حفظ'; throw e; })));
    $('[data-c]', box).addEventListener('click', async e => { try { await navigator.clipboard.writeText(u.uid); e.target.textContent = 'نُسخ'; } catch { say('حدّد المعرّف وانسخه يدويًا.'); } });
    const d = $('[data-d]', box); let armed = false; d.addEventListener('click', () => { if (!armed) { armed = true; d.textContent = 'تأكيد الحذف نهائيًا'; return; } run(d, () => cloud.erase($('.accx input', box)?.value)); });
    const prem = d => { const p = $('.prem', box); if (p && d > new Date()) p.textContent = `بريميوم حتى ${d.toLocaleDateString('ar', { day: 'numeric', month: 'long', year: 'numeric', calendar: 'gregory', numberingSystem: 'latn' })}`; }; cloud.subOf().then(prem).catch(() => {});
    cloud.role().then(r => { const a = $('a[href="#admin"]', box); if (a && r) { a.hidden = false; if (r === 'mod') a.textContent = 'لوحة المشرف'; } }).catch(() => {});
    $('.code', box).addEventListener('submit', e => { e.preventDefault(); const i = $('.code input', box); if (!i.value.trim()) return say('اكتب الكود أولًا.'); run($('.code button', box), async () => { const d = await cloud.redeem(i.value); i.value = ''; prem(d); }, 'فُعّل الكود. استمتع بالبريميوم.'); });
    cloud.letter().then(n => { const l = $('.letter', box); if (!n || !l) return; l.hidden = false; l.innerHTML = `<b>رسالة من مطور الموقع</b><p class="mtext">${esc(n.text)}</p><button class="btn quiet" type="button">قرأتها، احذفها</button>`; $('button', l).addEventListener('click', e => run(e.currentTarget, async () => { await cloud.dropLetter(); l.hidden = true; })); }).catch(() => {});
  }
  const draw = () => {
    const u = cloud.who(), k = (u?.uid || '') + (cloud.needName() ? '?' : ''); if (k !== shown) { shown = k; if (u) { mode = 'in'; cloud.needName() ? naming(u) : member(u); } else { guest(); say(cloud.notice()); } }
    if (u && $('.nick', box)) { $('.nick', box).textContent = cloud.myName(); const n = $('.saved', box), t = cloud.lastSaved(), p = store.progress(); if (n) n.textContent = cloud.saveFailed() ? 'تعذّر الحفظ الآن. تقدّمك باقٍ على جهازك، واضغط «احفظ الآن» للمحاولة.' : t ? `آخر حفظ: ${new Date(t).toLocaleTimeString('ar', { hour: 'numeric', minute: '2-digit', numberingSystem: 'latn' })}` : 'جارٍ الحفظ…'; box.querySelectorAll('.accn b').forEach((b, i) => { b.textContent = [p.games, p.done, p.fav][i].length; }); }
  };
  onLeave(cloud.onAccount(draw));
  cloud.start().then(draw, () => { box.innerHTML = '<p>تعذّر الاتصال بخدمة الحسابات. تأكد من الإنترنت ثم أعد فتح الصفحة.</p>'; });
  return { el, title: 'حسابي' };
}
