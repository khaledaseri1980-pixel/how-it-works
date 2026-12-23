import { esc, icon, make } from '../ui.js';
import { TOOLS } from '../nav.js';
import { pageHead } from './parts.js';

// الأدوات بحسب ما يريده الزائر. كل أداة في nav.js يجب أن تظهر هنا مرة واحدة.
export const KINDS = [['لبيتك وأجهزتك', ['fix', 'codes', 'buy', 'plate', 'bill', 'load', 'smart', 'saudi', 'safety']], ['احسب', ['calc', 'relations', 'solar']], ['قِس ووصّل', ['house', 'read', 'meter', 'wiring']]];
export default async function () {
  const by = Object.fromEntries(TOOLS.map(t => [t.id, t]));
  return { title: 'الأدوات', el: make(`<div>${pageHead({ title: 'الأدوات', desc: 'لمشكلة عندك الآن، أو رقم تريد حسابه، أو ملصق تريد فهمه.' })}<section><div class="wrap toolx">${KINDS.map(([t, l]) => `<h2>${t}</h2><div class="ggrid">${l.map(k => `<a href="${by[k].href}" title="${esc(by[k].desc)}"><span class="gic">${icon(k)}</span><b>${esc(by[k].title)}</b></a>`).join('')}</div>`).join('')}</div></section></div>`) };
}
