// يضع خطًا منقّطًا تحت أول ظهور لكل مصطلح في الصفحة، ولمسه يفتح معناه بكلام بسيط.
import { $, esc, make } from './ui.js';
import { loadWords } from './content.js';
import { pattern } from './spell-words.js';

const AR = /[\u0621-\u0652]/;
const SKIP = '.gplay,.crumb,a,button,summary,h1,h2,h3,h4,label,svg,math,input,select,textarea,.eq,.now3,.mono,[dir=ltr],[contenteditable],.gl';
const OFF = /^(level|cards|progress|privacy|preferences|favorites|history|path|zero|start|home|$)/;
let ready;
const load = () => ready ||= loadWords().then(words => ({ words, ...pattern(words) }));

function mark(root, P, seen, skip) {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
  while (walk.nextNode()) { const n = walk.currentNode, p = n.parentElement; if (n.data.trim().length > 7 && !p.closest(SKIP) && p.closest('p,li,dd') && !skip(p)) nodes.push(n); }
  for (const n of nodes) {
    const out = []; let at = 0;
    for (const m of n.data.matchAll(P.re)) {
      const i = P.find(m[1]); if (i == null || seen.has(i)) continue; seen.add(i);
      // الحرف الملتصق بالكلمة (بالواط، والتيار) يدخل معها، وإلا انفصل عنها في الرسم
      let s = m.index + m[0].length - m[1].length, e = s + m[1].length; while (s > at && AR.test(n.data[s - 1])) s--; while (AR.test(n.data[e] || '')) e++;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'gl'; b.dataset.w = i; b.textContent = n.data.slice(s, e);
      out.push(n.data.slice(at, s), b); at = e;
    }
    if (out.length) n.replaceWith(...out, n.data.slice(at));
  }
}
let tip;
function show(b, [name, , text, en]) {
  const same = tip?.owner === b; hide(); if (same) return;
  tip = make(`<div class="gltip" role="status"><b>${esc(name)}${en ? ` <small dir="ltr">${esc(en)}</small>` : ''}</b><p>${esc(text)}</p></div>`); tip.owner = b; b.setAttribute('aria-expanded', 'true');
  document.body.append(tip);
  const r = b.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, up = r.bottom + h + 12 > innerHeight && r.top > h + 12;
  tip.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + 'px';
  tip.style.top = (up ? r.top - h - 8 : r.bottom + 8) + scrollY + 'px';
}
function hide() { if (!tip) return; tip.owner.removeAttribute('aria-expanded'); tip.remove(); tip = null; }
document.addEventListener('click', e => { if (tip && !e.target.closest('.gltip,.gl')) hide(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });

export async function gloss(el, hash) {
  hide(); if (OFF.test(hash)) return;
  const P = await load(), shut = p => { const d = p.closest('details:not([open])'); return d && el.contains(d); };
  mark(el, P, new Set(), shut);
  // المطوي يُعلَّم حين يُفتح، فلا يثقل الصفحة
  el.addEventListener('toggle', e => { const d = e.target; if (d.tagName !== 'DETAILS' || !d.open || d.dataset.gl) return; d.dataset.gl = 1; mark(d, P, new Set(), p => { const i = p.closest('details:not([open])'); return i && d.contains(i); }); }, true);
  el.addEventListener('click', e => { const b = e.target.closest('.gl'); if (b) show(b, P.words[b.dataset.w]); });
}
/** خطوات الشرح من الصفر مع التلميح الأخير. */
export const storyHtml = ({ steps, tip: t }) => `<ol class="flowx story">${steps.map(s => `<li><p>${esc(s)}</p></li>`).join('')}</ol>${t ? `<p class="keep">${esc(t)}</p>` : ''}`;
