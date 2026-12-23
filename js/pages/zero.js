// دروس «من الصفر»: لمن لا يعرف شيئًا عن الكهرباء. تعريف، ثم رسم يجرّبه، ثم مثال من البيت، ثم تخيّل، والتفاصيل مطوية.
import { $, esc, icon, make, rich } from '../ui.js';
import { loadZero } from '../content.js';
import { zeroFigure } from '../visuals/zero.js';
import { pageHead } from './parts.js';
import { realBox } from '../visuals/real.js';

// عنوان المجسم الواقعي لكل درس، ومجسم التفكيك المقابل له إن وُجد
const REAL = {
  power: ['داخل السلك'], circuit: ['دائرة حقيقية على الطاولة'], source: ['البطارية في الواقع', ['battery', 'فكّك البطارية قطعة قطعة']], wire: ['السلك في الواقع', ['cable', 'كابل كبير مفكك']],
  switch: ['المفتاح في الواقع', ['switch', 'فكّك المفتاح قطعة قطعة']], load: ['أحمال من بيتك', ['kettle', 'فكّك الغلاية']], three: ['غيّر الجهد وراقب الضوء'], socket: ['المقبس والقابس في الواقع'],
  short: ['لوحة البيت في الواقع', ['breaker', 'فكّك القاطع قطعة قطعة']], draw: ['الدائرة نفسها على الطاولة'], lamp: ['الدائرة داخل غرفة'], outlet: ['المقبس داخل غرفة'],
};

// الرسم والمجسم يتحركان معًا: من حالة الرسم إلى المجسم، ثم العكس
const same = k => [s => ({ [k]: String(s[k]) }), s => ({ [k]: s[k] })], DO = { bulb: 'b', fan: 'f', heat: 'k' }, UN = { b: 'bulb', f: 'fan', k: 'heat' };
const LINK = { power: same('on'), circuit: same('on'), switch: same('on'), draw: same('on'), short: same('x'), load: [s => ({ x: DO[s.load] }), s => ({ load: UN[s.x] })], three: [s => ({ v: String(s.v), r: s.r }), s => ({ v: s.v, r: s.r })] };

export default async function (id) {
  const { items } = await loadZero(), at = id ? items.findIndex(x => x.id === id) : 0, z = items[at], nx = items[at + 1];
  if (!z) throw new Error('هذا الدرس غير موجود.');
  const el = make(`<div>${pageHead({ path: [['#path', 'المسار التعليمي']], title: z.t, desc: z.sub })}<section><div class="wrap zerox"><p class="zdef">${rich(z.d)}</p><div class="zhost"></div>
    <div class="zcards"><div><h2>في حياتك</h2><p>${rich(z.life)}</p></div><div><h2>تخيّلها</h2><p>${rich(z.img)}</p></div><div class="fix"><h2>انتبه</h2><p>${rich(z.fix)}</p></div></div>
    <div class="qa">${z.more.map(m => `<details><summary><b>${esc(m.q)}</b></summary><p>${rich(m.a)}</p></details>`).join('')}</div>${z.id === 'outlet' ? '<p class="lk"><a href="#read">ثلاثة مخططات أخرى تقرؤها خطوة خطوة</a></p>' : ''}</div></section>
    <section class="after"><div class="wrap"><a class="cont" href="${nx ? '#zero-' + nx.id : '#path'}">${icon('start')}<span><b>${esc(nx ? nx.t : 'اختر مسارك')}</b><small>${nx ? `الدرس ${at + 2} من ${items.length}` : 'أنهيت دروس «من الصفر»'}</small></span>${icon('go')}</a></div></section></div>`);
  const fig = zeroFigure(z.id), real = realBox(z.id, ...REAL[z.id]), [to, back] = LINK[z.id] ?? [];
  $('.zhost', el).append(fig); $('.zhost', el).after(real);
  if (to) { const st = () => { const x = to(fig.state()); if (x.on === 'false') x.on = ''; return x; }; real.state = st(); fig.onState = () => { real.state = st(); real.sync?.(real.state); }; real.onState = s => fig.apply(back(s)); }
  return { el, title: z.t };
}
