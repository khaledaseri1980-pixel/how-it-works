// خريطة المواضيع: الموضوع في الوسط وحوله ما يرتبط به، ثم ما يخصه من المكتبة. تُشتق من content/gen/web.json
import { $, esc, icon, make } from '../ui.js';
import { loadNames, loadWeb, sections, topicMeta, topics } from '../content.js';
import { TOOLS } from '../nav.js';
import { store } from '../store.js';
import { pageHead } from './parts.js';

const KINDS = [['devices', 'أجهزة تعمل به'], ['parts', 'قطع'], ['laws', 'قوانين'], ['terms', 'مصطلحات'], ['symbols', 'رموز'], ['units', 'وحدات']];
export default async function (id) {
  if (!topicMeta(id)) id = topicMeta(store.last())?.id || 'ohms-law';
  const [W, names] = await Promise.all([loadWeb(), loadNames()]), t = topicMeta(id), w = W[id], near = w.near.map(topicMeta).filter(Boolean).slice(0, 8);
  const node = x => `<a href="#web-${x.id}" data-cat="${x.section.id}"><b>${esc(x.title)}</b><small>${esc(x.section.title)}</small></a>`, cells = near.map(node); while (cells.length < 8) cells.push('<i></i>');
  cells.splice(4, 0, `<a class="mid" href="#topic-${id}"><b>${esc(t.title)}</b><small>افتح الشرح</small></a>`);
  const lines = near.map((_, i) => { const k = i < 4 ? i : i + 1; return `<path d="M150 150L${(k % 3) * 100 + 50} ${Math.floor(k / 3) * 100 + 50}"/>`; }).join('');
  const el = make(`<div>${pageHead({ path: [['#tools', 'الأدوات']], title: 'خريطة المواضيع', desc: 'الموضوع في الوسط، وحوله ما يرتبط به. اضغط أي موضوع لينتقل إلى الوسط.' })}<section><div class="wrap webx">
    <label class="webpick">اختر موضوعًا<select>${sections.map(s => `<optgroup label="${esc(s.title)}">${topics.filter(x => x.section === s).map(x => `<option value="${x.id}"${x.id === id ? ' selected' : ''}>${esc(x.title)}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <div class="webmap" dir="ltr"><svg viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden="true">${lines}</svg><div class="webgrid" dir="rtl">${cells.join('')}</div></div>
    ${w.models.length ? `<h2>مجسمات</h2><ul class="chipsrow">${w.models.map(([m, n]) => `<li><a href="#lab-3d-${m}">${icon('3d')}<span>${esc(n)}</span></a></li>`).join('')}</ul>` : ''}
    ${KINDS.filter(([k]) => w[k]?.length).map(([k, n]) => `<h2>${n}</h2><ul class="chipsrow">${w[k].slice(0, 12).map(i => `<li><a href="#library-${k}-${i}"><span>${esc(names[k][i][0])}</span></a></li>`).join('')}</ul>`).join('')}</div></section></div>`);
  $('select', el).addEventListener('change', e => { location.hash = 'web-' + e.target.value; });
  return { el, title: TOOLS.find(x => x.id === 'web').title };
}
