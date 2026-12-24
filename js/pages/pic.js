// الصور والأمثلة الحية داخل الشروح المطوية. لا يُبنى أي منها إلا حين يظهر على الشاشة.
import { $, $$, esc, make, onLeave, rich, slider } from '../ui.js';
import { loadCircuits } from '../content.js';
import { circuitPanel } from '../engine/view.js';
import { grow } from '../engine/grow.js';
import { visual, visualPanel } from '../visuals/index.js';
import { mini, still } from '../visuals/minis.js';
import { LAW_EX, n } from '../lab/examples.js';

async function picture(ref) {
  const [, kind, name, hl] = ref.match(/^(\w):([^#]+)(?:#(.+))?$/);
  if (kind === 'm') return mini(name);
  if (kind === 'g') { const s = name.split(','), off = s.includes('off'); return circuitPanel(grow(s.filter(x => x !== 'off'), { off })); }
  if (kind === 'c') return circuitPanel((await loadCircuits())[name]);
  const v = await visual(name), el = visualPanel(v);
  if (hl) v.highlight(hl);
  return el;
}

/** مثال محلول: الموقف، والقيم التي يمكن تغييرها، وخطوات الحساب، ومعنى النتيجة. */
export function example(i) {
  const e = LAW_EX[i], s = {}, el = make(`<div class="exm"><h4>مثال محلول</h4><p>${rich(e.q)}</p><div class="ctrls"></div><ol class="work" dir="ltr" aria-live="polite"></ol><p class="mean"></p></div>`);
  const paint = () => { $('.work', el).innerHTML = e.f(s).map(l => `<li dir="auto">${esc(l)}</li>`).join(''); $('.mean', el).innerHTML = rich(e.a(s)); };
  for (const [k, x] of Object.entries(e.v)) { s[k] = x.value; $('.ctrls', el).append(slider({ ...x, format: q => `${n(q)} ${x.unit}`.trim() }, q => { s[k] = q; paint(); })); }
  paint();
  return el;
}

export function mountLive(root) {
  const io = new IntersectionObserver(list => list.forEach(async ({ isIntersecting, target: t }) => {
    if (!isIntersecting) return;
    io.unobserve(t);
    try { t.replaceChildren(t.dataset.pic ? await picture(t.dataset.pic) : example(+t.dataset.ex)); t.classList.add('ready'); } catch (e) { console.error(e); t.remove(); }
  }), { rootMargin: '250px' });
  onLeave(() => io.disconnect());
  const st = new IntersectionObserver(l => l.forEach(async ({ isIntersecting, target: t }) => {
    if (!isIntersecting) return; st.unobserve(t); const [, k, n] = t.dataset.still.match(/^(\w):([^#]+)/);
    try { t.replaceChildren(k === 'm' ? still(n) : (await visual(n, { isStatic: true })).el); } catch { t.remove(); }
  }), { rootMargin: '250px' });
  onLeave(() => st.disconnect()); $$('[data-still]', root).forEach(t => st.observe(t));
  $$('[data-pic],[data-ex]', root).forEach(t => io.observe(t));
}
