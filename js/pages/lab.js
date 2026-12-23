import { make } from '../ui.js';
import { LAB } from '../nav.js';
import { loadExperiments, loadModels3d, topics } from '../content.js';
import { LAWS } from '../lab/values.js';
import { directory, pageHead } from './parts.js';

export default async function () {
  const [ex, m3] = await Promise.all([loadExperiments(), loadModels3d()]), top = (base, list) => list.slice(0, 4).map(x => [base + x.id, x.title]);
  const links = { start: [['#start', 'افتح دائرة اللمبة']], builder: [['#lab-builder', 'افتح لوحة التوصيل']], experiments: top('#lab-experiments-', ex.items), '3d': top('#lab-3d-', m3.items), values: top('#lab-values-', LAWS), models: top('#lab-models-', topics.filter(t => !t.visual.startsWith('circuit:'))) };
  return { title: 'المختبر', el: make(`<div>${pageHead({ title: 'المختبر', desc: 'جرّب بلا خطر. كل قيمة تراها هنا محسوبة من قوانين الدائرة، لكن النماذج مبسّطة للتعلّم. الترتيب من الأسهل إلى الأكثر حرية.' })}
    <section><div class="wrap">${directory(LAB.map(x => ({ ...x, links: links[x.id] })))}
    <aside class="safety"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500L22 20.500H2zM12 10v5M12 17.500v.5"/></svg><div><h3>المختبر افتراضي بالكامل</h3><p>نجاح دائرة هنا لا يعني أنها آمنة أو مطابقة للمواصفات في الواقع. المحاكاة لا تحسب مقاطع الكابلات ولا العزل ولا مخاطر الصعق، ولا تغني عن مختص.</p></div></aside></div></section></div>`) };
}
