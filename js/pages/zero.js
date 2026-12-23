// دروس «من الصفر»: لمن لا يعرف شيئًا عن الكهرباء. تعريف، ثم رسم يجرّبه، ثم مثال من البيت، ثم تخيّل، والتفاصيل مطوية.
import { $, esc, icon, make, rich } from '../ui.js';
import { loadZero } from '../content.js';
import { zeroFigure } from '../visuals/zero.js';
import { pageHead } from './parts.js';

export default async function (id) {
  const { items } = await loadZero(), at = id ? items.findIndex(x => x.id === id) : 0, z = items[at], nx = items[at + 1];
  if (!z) throw new Error('هذا الدرس غير موجود.');
  const el = make(`<div>${pageHead({ path: [['#path', 'المسار التعليمي']], title: z.t, desc: z.sub })}<section><div class="wrap zerox"><p class="zdef">${rich(z.d)}</p><div class="zhost"></div>
    <div class="zcards"><div><h2>في حياتك</h2><p>${rich(z.life)}</p></div><div><h2>تخيّلها</h2><p>${rich(z.img)}</p></div><div class="fix"><h2>انتبه</h2><p>${rich(z.fix)}</p></div></div>
    <div class="qa">${z.more.map(m => `<details><summary><b>${esc(m.q)}</b></summary><p>${rich(m.a)}</p></details>`).join('')}</div>${z.id === 'lamp' ? '<p class="lk"><a href="#read">ثلاثة مخططات أخرى تقرؤها خطوة خطوة</a></p>' : ''}</div></section>
    <section class="after"><div class="wrap"><a class="cont" href="${nx ? '#zero-' + nx.id : '#path'}">${icon('start')}<span><b>${esc(nx ? nx.t : 'اختر مسارك')}</b><small>${nx ? `الدرس ${at + 2} من ${items.length}` : 'أنهيت دروس «من الصفر»'}</small></span>${icon('go')}</a></div></section></div>`);
  $('.zhost', el).append(zeroFigure(z.id));
  return { el, title: z.t };
}
