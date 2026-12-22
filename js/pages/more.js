import { $, make } from '../ui.js';
import { MORE } from '../nav.js';
import { themeChoice } from '../site.js';
import { directory, pageHead } from './parts.js';

export default async function () {
  const el = make(`<div>${pageHead({ title: 'المزيد' })}<section><div class="wrap">${directory(MORE)}
    <div class="setrow"><div><h3>المظهر</h3><p>يُحفظ اختيارك على هذا الجهاز.</p></div></div></div></section></div>`);
  $('.setrow', el).append(themeChoice());
  return { el, title: 'المزيد' };
}
