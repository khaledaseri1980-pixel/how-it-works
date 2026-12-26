// بلاغ أو استفسار أو اقتراح. الإرسال بحساب، ليصل الرد إلى صاحبه.
import { $, choice, esc, make, onLeave } from '../ui.js';
import { MORE } from '../nav.js';
import * as cloud from '../cloud.js';
import { pageHead, split, subnav } from './parts.js';
const KIND = { bug: 'بلاغ عن خطأ', ask: 'استفسار', idea: 'اقتراح', other: 'غير ذلك' }, DRAFT = 'hiw.msg';
const keep = v => { try { v ? sessionStorage.setItem(DRAFT, v) : sessionStorage.removeItem(DRAFT); } catch { /* غير متاح */ } }, kept = () => { try { return sessionStorage.getItem(DRAFT) || ''; } catch { return ''; } };
const day = d => d ? d.toLocaleDateString('ar', { day: 'numeric', month: 'long', calendar: 'gregory', numberingSystem: 'latn' }) : '';
export default async function (page = '') {
  const el = make(`<div>${pageHead({ path: [['#more', 'المزيد']], title: 'بلاغ أو اقتراح', desc: 'أبلغ عن خطأ، أو اسأل، أو اقترح. يصل كلامك إلى مطور الموقع وحده، ويظهر رده في هذه الصفحة.' })}${split(subnav('المزيد', MORE, 'contact'), `<div class="acc"><form novalidate><div class="kinds"></div><label>رسالتك<textarea name="text" rows="6" maxlength="1000" required></textarea></label>${page ? '<p class="hint">سنرسل معها رابط الصفحة التي جئت منها.</p>' : ''}<button class="btn hot wide">أرسل</button></form><p class="accmsg" role="alert"></p><div class="mine"></div></div>`)}</div>`), f = $('form', el), msg = $('.accmsg', el), box = $('.mine', el);
  let kind = page ? 'bug' : 'ask'; $('.kinds', el).append(choice('نوع الرسالة', Object.entries(KIND), kind, v => { kind = v; }));
  f.text.value = kept(); f.text.addEventListener('input', () => keep(f.text.value));
  const say = (t, ok) => { msg.innerHTML = t; msg.classList.toggle('good', !!ok); };
  async function mine() {
    if (!cloud.who()) { box.replaceChildren(); return; }
    const all = await cloud.msg.mine(); box.innerHTML = all.length ? '<h2>رسائلك</h2><ul class="admu"></ul>' : '';
    all.forEach(m => { const li = make(`<li><small>${KIND[m.kind]} · ${day(m.at)}</small><p class="mtext">${esc(m.text)}</p>${m.reply ? `<p class="mtext reply"><b>الرد:</b> ${esc(m.reply)}</p>` : `<small>${m.open ? 'لم يُرد عليها بعد' : 'قُرئت'}</small>`}<div class="row"><button class="btn quiet" type="button">احذفها</button></div></li>`), b = $('button', li); b.addEventListener('click', async () => { b.disabled = true; try { await cloud.msg.drop(m.id); li.remove(); } catch (e) { say(cloud.explain(e)); b.disabled = false; } }); $('.admu', box).append(li); });
  }
  f.addEventListener('submit', async e => {
    e.preventDefault(); const text = f.text.value.trim(), b = $('.hot', f); if (text.length < 5) return say('اكتب رسالتك أولًا.');
    b.disabled = true; say('');
    try { await cloud.start(); if (!cloud.who()) return say('<a href="#account">سجّل دخولك</a> أولًا ليصلك الرد. ما كتبته محفوظ، وستجده هنا بعد الدخول.'); if (!cloud.myName()) await cloud.sync(); await cloud.msg.send(kind, text, page); f.text.value = ''; keep(''); say('وصلت رسالتك. ستجد الرد هنا.', true); await mine(); } catch (x) { say(cloud.explain(x)); } finally { b.disabled = false; }
  });
  onLeave(cloud.onAccount(() => { if (!cloud.who()) box.replaceChildren(); }));
  if (cloud.signedBefore()) cloud.start().then(mine).catch(() => {});
  return { el, title: 'بلاغ أو اقتراح' };
}
