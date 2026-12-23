import { make } from '../ui.js';
import { TOOLS } from '../nav.js';
import { directory, pageHead } from './parts.js';

export default async function () {
  return { title: 'الأدوات', el: make(`<div>${pageHead({ title: 'الأدوات', desc: 'لمشكلة عندك الآن، أو رقم تريد حسابه، أو ملصق تريد فهمه.' })}<section><div class="wrap">${directory(TOOLS)}</div></section></div>`) };
}
