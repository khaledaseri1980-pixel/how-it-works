import { make } from '../ui.js';
import { TOOLS } from '../nav.js';
import { iconGrid, pageHead } from './parts.js';

// الأدوات بحسب ما يريده الزائر. كل أداة في nav.js يجب أن تظهر هنا مرة واحدة.
export const KINDS = [['لبيتك وأجهزتك', ['fix', 'preventive', 'codes', 'buy', 'plate', 'bill', 'load', 'smart', 'voltage', 'safety']], ['احسب واربط', ['calc', 'relations', 'web', 'solar']], ['قِس ووصّل', ['house', 'read', 'meter', 'wiring', 'star-delta', 'cables']]];
// تتكرر أعلى الصفحة لمن يريدها مباشرة
export const QUICK = ['fix', 'bill', 'calc'];
export default async function () {
  const by = Object.fromEntries(TOOLS.map(t => [t.id, t]));
  return { title: 'الأدوات', el: make(`<div>${pageHead({ title: 'الأدوات', desc: 'لمشكلة عندك الآن، أو رقم تريد حسابه، أو ملصق تريد فهمه.' })}<section><div class="wrap toolx"><h2>وصول سريع</h2><div class="quick">${iconGrid(QUICK.map(k => by[k]))}</div>${KINDS.map(([t, l]) => `<h2>${t}</h2>${iconGrid(l.map(k => by[k]))}`).join('')}</div></section></div>`) };
}
