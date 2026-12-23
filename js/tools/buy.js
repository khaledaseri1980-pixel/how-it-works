// «قبل أن تشتري»: ثلاثة أرقام تنظر إليها، وخطأ شائع تتجنبه، وخطوة قبل الدفع.
import { esc, icon, make, rich } from '../ui.js';
import { loadBuy } from '../content.js';
import { chips, glyph } from '../pages/glyph.js';
import { pageHead } from '../pages/parts.js';

const T = 'قبل أن تشتري', face = x => x.icon ? icon(x.icon) : glyph('devices', x.dev);
export default async function (at) {
  const { groups, items } = await loadBuy(), path = [['#tools', 'الأدوات']];
  if (at == null) {
    const el = make(`<div>${pageHead({ path, title: T, desc: 'ثلاثة أرقام تنظر إليها، وخطأ واحد تتجنبه. اختر ما ستشتريه.' })}<section><div class="wrap buyx"></div></section></div>`);
    el.querySelector('.buyx').append(chips('فئات الشراء', groups.map((g, k) => [g, items.flatMap((x, i) => x.g === k ? [[x, i]] : [])]), 'ggrid', ([x, i]) => `<a href="#buy-${i}"><span class="gic">${face(x)}</span><b>${esc(x.name)}</b></a>`, 'buy'));
    return { el, title: T };
  }
  const x = items[at]; if (!x) throw new Error('هذا المنتج غير موجود في الدليل.');
  const el = make(`<div>${pageHead({ path: [...path, ['#buy', T]], title: x.name, desc: 'انظر إلى هذه الثلاثة أولًا.' })}<section><div class="wrap buyx"><ol class="three">${x.n.map(([v, n, d]) => `<li><b dir="auto">${esc(v)}</b><div><h2>${esc(n)}</h2><p>${rich(d)}</p></div></li>`).join('')}</ol>
    <div class="say no">${icon('x')}<p><b>خطأ شائع</b>${rich(x.no)}</p></div><div class="say yes">${icon('check')}<p><b>قبل الدفع</b>${rich(x.do)}</p></div>
    <p class="lk">${x.to.map(([h, t]) => `<a href="${h}">${esc(t)}</a>`).join('')}</p></div></section></div>`);
  return { el, title: `${T}: ${x.name}` };
}
