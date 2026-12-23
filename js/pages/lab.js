import { make } from '../ui.js';
import { LAB } from '../nav.js';
import { iconGrid, pageHead } from './parts.js';

export default async function () {
  return { title: 'المختبر', el: make(`<div>${pageHead({ title: 'المختبر', desc: 'جرّب بلا خطر. كل قيمة تراها هنا محسوبة من قوانين الدائرة، لكن النماذج مبسّطة للتعلّم. الترتيب من الأسهل إلى الأكثر حرية.' })}
    <section><div class="wrap toolx">${iconGrid(LAB)}
    <aside class="safety"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500L22 20.500H2zM12 10v5M12 17.500v.5"/></svg><div><h3>المختبر افتراضي بالكامل</h3><p>نجاح دائرة هنا لا يعني أنها آمنة أو مطابقة للمواصفات في الواقع. المحاكاة لا تحسب مقاطع الكابلات ولا العزل ولا مخاطر الصعق، ولا تغني عن مختص.</p></div></aside></div></section></div>`) };
}
