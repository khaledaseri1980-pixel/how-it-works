import { $, choice, make } from '../ui.js';
import { MORE } from '../nav.js';
import { store } from '../store.js';
import { pageHead, tiles } from './parts.js';

export default async function () {
  const el = make(`<div>${pageHead({ title: 'المزيد', ic: 'more' })}<section><div class="wrap">${tiles(MORE)}
    <div class="setrow"><div><h3>المظهر</h3><p>يُحفظ اختيارك على هذا الجهاز.</p></div></div></div></section></div>`);
  $('.setrow', el).append(choice('المظهر', [['light', 'نهاري'], ['dark', 'ليلي'], ['', 'حسب الجهاز']], store.setting('theme') || '', v => store.set('theme', v)));
  return { el, title: 'المزيد' };
}
