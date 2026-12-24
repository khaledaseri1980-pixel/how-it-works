// رسوم الطباعة: الشاشة تعرض وضعًا واحدًا وتبدّل بينها بالأزرار، والورقة تحتاجها كلها جنبًا إلى جنب.
import { $, $$, esc, make } from './ui.js';
import { visual } from './visuals/index.js';
import { mini } from './visuals/minis.js';

const MAX = 6, same = x => x.innerHTML.replace(/\s+/g, ' ');
const fig = (el, cap, note = '') => { const f = make(`<figure>${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`), c = el.cloneNode(true); c.classList.remove('focus'); $$('.scope', c).forEach(x => x.remove()); $$('.hl', c).forEach(x => x.classList.remove('hl')); f.prepend(c); if (note) f.append(make(`<p>${note}</p>`)); return f; };
const box = list => { const b = make(`<div class="figs n${Math.min(list.length, 3)}${list.length === 4 ? ' n4' : ''}"></div>`); b.append(...list); return b; };

/** يمر على أزرار أول اختيار يغيّر الرسم، ويأخذ صورة لكل وضع. */
function byChoice(groups, shot) {
  for (const g of groups) {
    const seen = new Set(), out = [], bs = $$('button', g), was = bs.find(b => b.getAttribute('aria-pressed') === 'true');
    for (const b of bs) { b.click(); const [el, note] = shot(), k = same(el); if (!seen.has(k)) { seen.add(k); out.push(fig(el, /[\u0621-\u064a]/.test(b.textContent) || bs.length < 3 ? b.textContent : `${g.getAttribute('aria-label')}: ${b.textContent}`, note)); } }
    if (out.length > 1) return out.slice(0, MAX);
    was?.click();
  }
  return [];
}

/** كل أوضاع رسم الموضوع. وإن لم يكن له أزرار أوضاع فحالاته في خطوات الشرح. */
export async function figures(ref, steps = []) {
  const v = await visual(ref, { isStatic: true }), run = () => { for (let i = 0; i < 90; i++) v.frame(1 / 60); };
  let list = byChoice(v.controls.filter(c => c.matches?.('.choice')), () => { run(); return [v.el]; });
  if (!list.length) {
    const seen = new Set();
    steps.forEach((s, i) => { if (i && !s.set) return; const k = JSON.stringify(s.set || 0); if (seen.has(k)) return; seen.add(k); if (s.set) v.set(s.set); run(); list.push(fig(v.el, s.t)); });
  }
  if (!list.length) { run(); list = [fig(v.el, '')]; }
  return box(list.slice(0, MAX));
}

/** الصور الصغيرة داخل البطاقات: كل اختيار مع جملته. */
export function miniFigures(id) {
  const m = mini(id), list = byChoice($$('.choice', m), () => [$('svg', m), $('.msay', m).innerHTML]);
  return list.length ? box(list) : null;
}
