// ما يراه صاحب الحساب المحظور مكان كل صفحات الموقع.
import { $, esc, make } from '../ui.js';
import * as cloud from '../cloud.js';
export default async function () {
  const b = cloud.blocked() || {}, day = b.until && new Date(b.until).toLocaleDateString('ar', { day: 'numeric', month: 'long', year: 'numeric', calendar: 'gregory', numberingSystem: 'latn' });
  const el = make(`<div class="wrap wait"><h1>حسابك محظور</h1><p>${day ? `ينتهي الحظر ${day}.` : 'أوقف مطور الموقع هذا الحساب.'}</p>${b.why ? `<p>السبب: ${esc(b.why)}</p>` : ''}<div class="row"><button class="btn quiet" type="button">تحقق من جديد</button></div><p class="hint" role="status"></p></div>`), btn = $('button', el);
  btn.addEventListener('click', async () => { btn.disabled = true; try { await cloud.start(); await cloud.sync(); if (el.isConnected) $('.hint', el).textContent = 'ما زال الحظر ساريًا.'; } catch (e) { $('.hint', el).textContent = cloud.explain(e); } btn.disabled = false; });
  return { el, title: 'حسابك محظور' };
}
