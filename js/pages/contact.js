// بلاغ أو استفسار أو اقتراح. الإرسال بحساب، ليصل الرد إلى صاحبه.
import { $, choice, esc, make, onLeave } from '../ui.js';
import { MORE } from '../nav.js';
import * as cloud from '../cloud.js';
import { live } from '../live.js';
import { pageHead, split, subnav } from './parts.js';
const KIND = { bug: 'بلاغ عن خطأ', ask: 'استفسار', idea: 'اقتراح', other: 'غير ذلك' }, DRAFT = 'hiw.msg';
const keep = v => { try { v ? sessionStorage.setItem(DRAFT, v) : sessionStorage.removeItem(DRAFT); } catch { /* غير متاح */ } }, kept = () => { try { return sessionStorage.getItem(DRAFT) || ''; } catch { return ''; } };
const day = d => d ? d.toLocaleDateString('ar', { day: 'numeric', month: 'long', calendar: 'gregory', numberingSystem: 'latn' }) : '';
export default async function (page = '') {
  const el = make(`<div>${pageHead({ path: [['#more', 'المزيد']], title: 'بلاغ أو اقتراح', desc: 'أبلغ عن خطأ، أو اسأل، أو اقترح. يصل كلامك إلى مطور الموقع ومن يعيّنه من المشرفين، ويظهر الرد في هذه الصفحة.' })}${split(subnav('المزيد', MORE, 'contact'), `<div class="acc">${cloud.signedBefore() ? '' : '<p class="hint">تحتاج حسابًا ليصلك الرد. <a href="#account">سجّل دخولك</a> أولًا.</p>'}<form novalidate><div class="kinds"></div><label>رسالتك<textarea name="text" rows="5" maxlength="500" required></textarea></label><p class="hint left"></p>${page ? '<p class="hint">سنرسل معها رابط الصفحة التي جئت منها.</p>' : ''}<button class="btn hot wide">أرسل</button></form><p class="accmsg" role="alert"></p><div class="mine"></div></div>`)}</div>`), f = $('form', el), msg = $('.accmsg', el), box = $('.mine', el);
  let kind = page ? 'bug' : 'ask'; $('.kinds', el).append(choice('نوع الرسالة', Object.entries(KIND), kind, v => { kind = v; }));
  const left = () => { const t = f.text.value.trim(), link = /https?:|www\./i.test(t); $('.hot', f).disabled = t.length < 10 || link; $('.left', el).textContent = `${f.text.value.length} من 500 حرف. ${link ? 'احذف الرابط ليعمل زر الإرسال.' : t.length < 10 ? 'اكتب 10 أحرف على الأقل.' : 'دون روابط.'}`; };
  f.text.value = kept().slice(0, 500); left(); f.text.addEventListener('input', () => { keep(f.text.value); left(); });
  const say = (t, ok) => { msg.innerHTML = t; msg.classList.toggle('good', !!ok); };
  async function mine() {
    if (!cloud.who()) { box.replaceChildren(); return; }
    const all = await cloud.msg.mine(); box.innerHTML = all.length ? '<h2>رسائلك</h2><ul class="admu"></ul>' : '';
    all.forEach(m => { const li = make(`<li><small>${KIND[m.kind]} · ${day(m.at)}</small><p class="mtext">${esc(m.text)}</p>${m.reply ? `<p class="mtext reply"><b>الرد:</b> ${esc(m.reply)}</p>` : `<small>${m.open ? 'لم يُرد عليها بعد' : 'قُرئت'}</small>`}<div class="row"><button class="btn quiet" type="button">احذفها</button></div></li>`), b = $('button', li); b.addEventListener('click', async () => { b.disabled = true; try { await cloud.msg.drop(m.id); li.remove(); } catch (e) { say(cloud.explain(e)); b.disabled = false; } }); $('.admu', box).append(li); });
  }
  f.addEventListener('submit', async e => {
    e.preventDefault(); const text = f.text.value.trim().replace(/\n{3,}/g, '\n\n'), b = $('.hot', f); if (text.length < 10) return say('اكتب رسالتك بوضوح: 10 أحرف أو أكثر.');
    b.disabled = true; say('');
    try { await cloud.start(); if (!cloud.who()) return say('<a href="#account">سجّل دخولك</a> أولًا ليصلك الرد. ما كتبته محفوظ، وستجده هنا بعد الدخول.'); if (!cloud.myName()) await cloud.sync(); await cloud.msg.send(kind, text, page); f.text.value = ''; keep(''); left(); say('وصلت رسالتك. ستجد الرد هنا.', true); await mine(); } catch (x) { say(cloud.explain(x)); if (x?.code === 'x/unsure') { const r = make('<button class="btn quiet" type="button">أرسل رسالة التأكيد من جديد</button>'); r.addEventListener('click', async () => { r.disabled = true; try { await cloud.msg.confirm(); say('أرسلناها. راجع البريد غير المرغوب أيضًا.', true); } catch (e) { say(cloud.explain(e)); } }); msg.append(' ', r); } } finally { left(); }
  });
  onLeave(cloud.onAccount(() => { if (!cloud.who()) box.replaceChildren(); }));
  if (!live().msgs) { f.hidden = true; say('استقبال الرسائل متوقف مؤقتًا. جرّب لاحقًا.'); }
  if (cloud.signedBefore()) cloud.start().then(mine).catch(() => {});
  return { el, title: 'بلاغ أو اقتراح' };
}
