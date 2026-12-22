import { $, esc, make } from '../ui.js';
import { topics } from '../content.js';
import { visual, visualPanel } from '../visuals/index.js';
import { pageHead, subnav } from '../pages/parts.js';

export default async function (id) {
  // النماذج هي رسوم المواضيع نفسها، ملء الشاشة وبلا شرح مرحلي
  const list = topics.filter(t => !t.visual.startsWith('circuit:')), t = id ? list.find(x => x.id === id) : list[0];
  if (!t) throw new Error('هذا النموذج غير موجود.');
  const el = make(`<div>${pageHead({ path: [['#lab', 'المختبر']], title: 'النماذج التفاعلية', ic: 'models', extra: subnav('النماذج', list.map(x => ({ ...x, href: '#lab-models-' + x.id })), t.id) })}
    <section><div class="wrap model"><div class="stage"></div><div class="row"><a class="btn" href="#topic-${t.id}">اقرأ شرح ${esc(t.title)}</a></div></div></section></div>`);
  $('.stage', el).append(visualPanel(await visual(t.visual)));
  return { el, title: 'النماذج التفاعلية' };
}
