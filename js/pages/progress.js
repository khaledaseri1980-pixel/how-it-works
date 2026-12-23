// «تقدمي»: أين وصلت، وما التالي. كله من المحفوظ على هذا الجهاز.
import { esc, icon, make } from '../ui.js';
import { loadPath, sections, topicMeta, topics } from '../content.js';
import { store } from '../store.js';
import { nameOf, nextOf, stations } from '../step.js';
import { goalCards } from './path.js';
import { pageHead } from './parts.js';

const bar = (n, all) => `<span class="pbar"><i style="width:${n / all * 100}%"></i></span>`;
/** المقترح التالي: محطة المسار المختار، وإلا أول موضوع لم يُفتح بعد آخر موضوع. */
export function suggest(goals) {
  const g = goals.find(x => x.id === store.goal());
  if (g) { const h = nextOf(stations(g), store.isDone); if (h) return { href: h, t: nameOf(g.stages.flatMap(s => s.s).find(x => x[0] === h)), why: `المحطة التالية في «${g.t}»` }; }
  const at = topics.findIndex(t => t.id === store.last()), t = [...topics.slice(at + 1), ...topics.slice(0, at + 1)].find(x => !store.seen(x.id));
  return t && { href: '#topic-' + t.id, t: t.title, why: at < 0 ? 'أول موضوع في الترتيب' : 'لم تفتحه بعد' };
}
const card = (ic, href, small, b) => `<a class="cont" href="${href}">${icon(ic)}<span><small>${esc(small)}</small><b>${esc(b)}</b></span>${icon('go')}</a>`;

export default async function () {
  const { goals } = await loadPath(), last = topicMeta(store.last()), nx = suggest(goals), n = topics.filter(t => store.seen(t.id)).length;
  const rows = sections.map(s => { const l = topics.filter(t => t.section === s); return [s, l.filter(t => store.seen(t.id)).length, l.length]; }).filter(r => r[2]);
  return { title: 'تقدمي', el: make(`<div>${pageHead({ title: 'تقدمي', desc: 'محفوظ على هذا الجهاز فقط، ولا يراه أحد غيرك.' })}<section><div class="wrap prog">
    <div class="two2">${last ? card('history', '#topic-' + last.id, 'آخر موضوع فتحته', last.title) : ''}${nx ? card('start', nx.href, nx.why, nx.t) : ''}</div>
    <div><h2>المسارات</h2>${goalCards(goals)}</div>
    <div><h2>المواضيع</h2><p class="pline"><b>فتحت ${n} من ${topics.length}</b>${bar(n, topics.length)}</p><ul class="psec">${rows.map(([s, a, b]) => `<li><a href="#section-${s.id}" data-cat="${s.id}">${icon(s.id)}<span>${esc(s.title)}${bar(a, b)}</span><small>${a} من ${b}</small></a></li>`).join('')}</ul></div>
    <p class="lk"><a href="#history">سجل المشاهدة</a><a href="#favorites">المفضلة</a></p></div></section></div>`) };
}
