// دروس «من الصفر»: لمن لا يعرف شيئًا عن الكهرباء. تعريف، ثم رسم يجرّبه، ثم مثال من البيت، ثم تخيّل، والتفاصيل مطوية.
import { $, esc, icon, make, rich } from '../ui.js';
import { loadZero } from '../content.js';
import { zeroFigure } from '../visuals/zero.js';
import { pageHead } from './parts.js';
import { realBox } from '../visuals/real.js';

// عنوان المجسم الواقعي لكل درس، ومجسم التفكيك المقابل له إن وُجد
const REAL = {
  power: ['داخل السلك'], circuit: ['دائرة حقيقية على الطاولة'], source: ['المصدر في الواقع', ['battery', 'فكّك البطارية قطعة قطعة']], wire: ['السلك في الواقع', ['cable', 'كابل كبير مفكك']],
  switch: ['المفتاح في الواقع', ['switch', 'فكّك المفتاح قطعة قطعة']], load: ['أحمال من بيتك', ['kettle', 'فكّك الغلاية']], three: ['غيّر الجهد وراقب الضوء'], socket: ['المقبس والقابس في الواقع'],
  short: ['لوحة البيت في الواقع', ['breaker', 'فكّك القاطع قطعة قطعة']], draw: ['الدائرة نفسها على الطاولة'], lamp: ['الدائرة داخل غرفة'], outlet: ['المقبس داخل غرفة'],
};

// الرسم والمجسم يتحركان معًا: من حالة الرسم إلى المجسم، ثم العكس
const same = k => [s => ({ [k]: String(s[k]) }), s => ({ [k]: s[k] })], DO = { bulb: 'b', fan: 'f', heat: 'k' }, UN = { b: 'bulb', f: 'fan', k: 'heat' };
const TABLE = { src: 'بطارية', sw: 'مفتاح', load: 'لمبة', wire: 'سلك' };
const LINK = { power: same('on'), circuit: [...same('on'), TABLE], switch: [...same('on'), { sw: 'زر المفتاح' }], draw: [...same('on'), TABLE], short: same('x'), load: [s => ({ x: DO[s.load] }), s => ({ load: UN[s.x] })], three: [s => ({ v: String(s.v), r: s.r }), s => ({ v: s.v, r: s.r }), { src: 'المصدر', load: 'لمبة' }],
  source: [s => ({ x: s.src, in: '' }), s => ({ src: s.x })], wire: [s => ({ x: s.m, in: '' }), s => ({ m: s.x }), { gap: 'الفجوة', src: 'بطارية', load: 'لمبة', wire: 'سلك' }],
  // وهذه يُربط فيها أيضًا الجزء المختار باسمه على المجسم
  socket: [() => ({}), () => ({}), { e: 'أرضي', n: 'نيوترال', l: 'طور' }],
  lamp: [s => ({ on: { on: '1', off: '', bad: 'b' }[s.m] }), s => ({ m: { 1: 'on', b: 'bad' }[s.on] || 'off' }), { l: 'طور', q: 'القاطع', s: 'المفتاح', w: 'إلى اللمبة', h: 'اللمبة', n: 'نيوترال', e: 'أرضي' }],
  outlet: [s => ({ on: { on: '1', off: '' }[s.m] ?? 'f', trip: s.m === 'trip' ? '1' : '' }), s => ({ m: { 1: 'on', f: 'fault' }[s.on] || 'off' }), { l: 'طور', r: 'قاطع التسرب', q: 'القاطع', s: 'المقبس', p: 'القابس', h: 'غلاية', n: 'نيوترال', e: 'أرضي' }] };

export default async function (id) {
  const { items } = await loadZero(), at = id ? items.findIndex(x => x.id === id) : 0, z = items[at], nx = items[at + 1];
  if (!z) throw new Error('هذا الدرس غير موجود.');
  const el = make(`<div>${pageHead({ path: [['#path', 'المسار التعليمي']], title: z.t, desc: z.sub })}<section><div class="wrap zerox"><p class="zdef">${rich(z.d)}</p><div class="zhost"></div>
    <div class="zcards"><div><h2>في حياتك</h2><p>${rich(z.life)}</p></div><div><h2>تخيّلها</h2><p>${rich(z.img)}</p></div><div class="fix"><h2>انتبه</h2><p>${rich(z.fix)}</p></div></div>
    <div class="qa">${z.more.map(m => `<details><summary><b>${esc(m.q)}</b></summary><p>${rich(m.a)}</p></details>`).join('')}</div>${z.id === 'outlet' ? '<p class="lk"><a href="#read">ثلاثة مخططات أخرى تقرؤها خطوة خطوة</a></p>' : ''}</div></section>
    <section class="after"><div class="wrap"><a class="cont" href="${nx ? '#zero-' + nx.id : '#path'}">${icon('start')}<span><b>${esc(nx ? nx.t : 'اختر مسارك')}</b><small>${nx ? `الدرس ${at + 2} من ${items.length}` : 'أنهيت دروس «من الصفر»'}</small></span>${icon('go')}</a></div></section></div>`);
  const fig = zeroFigure(z.id), real = realBox(z.id, ...REAL[z.id]), [to, back, parts] = LINK[z.id] ?? [];
  $('.zhost', el).append(fig); $('.zhost', el).after(real);
  if (to) {
    let busy = false; const name = () => parts ? parts[fig.state().sel] || '' : undefined, st = () => { const x = to(fig.state()); if (x.on === 'false') x.on = ''; return x; };
    real.state = st(); real.name = name();
    fig.onState = () => { real.state = st(); real.name = name(); if (!busy || !parts) real.sync?.(real.state, real.name); };
    real.onState = (s, on) => { if (busy) return; busy = true; const sel = on && parts && Object.keys(parts).find(k => on.startsWith(parts[k])); fig.apply({ ...back(s), ...(sel ? { sel } : {}) }); busy = false; };
  }
  return { el, title: z.t };
}
