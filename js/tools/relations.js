// العلاقات: كيف تؤثر كمية في أخرى. تُحسب من جدول المعادلات، ومعها روابط بين أشياء لا يجمعها قانون.
import { $, $$, esc, make, rich, slider } from '../ui.js';
import { pageHead } from '../pages/parts.js';
import { html, parse } from '../lab/expr.js';
import { Q, chain, links, near } from '../lab/formulas.js';
import { loadRelations } from '../content.js';
import { num, symbol } from './calc.js';

const KIND = e => e.exp === 1 ? ['up', 'طردية', 'إذا تضاعف {b} تضاعف {a}.'] : e.exp === -1 ? ['down', 'عكسية', 'إذا تضاعف {b} صار {a} نصفه.'] : e.exp === 2 ? ['up', 'تربيعية', 'إذا تضاعف {b} صار {a} أربعة أضعاف.']
  : e.exp === 3 ? ['up', 'تكعيبية', 'إذا تضاعف {b} صار {a} ثمانية أضعاف.'] : e.exp === 0.5 ? ['up', 'مع الجذر', 'ليتضاعف {a} يلزم أربعة أضعاف {b}.'] : e.exp === -2 ? ['down', 'عكسية تربيعية', 'إذا تضاعف {b} صار {a} ربعه.'] : e.exp === -0.5 ? ['down', 'عكسية مع الجذر', 'إذا صار {b} أربعة أضعاف نقص {a} إلى النصف.']
    : e.dir > 0 ? ['up', 'يزيد معه', 'كلما زاد {b} زاد {a}، لكن ليس بالنسبة نفسها.'] : ['down', 'ينقص معه', 'كلما زاد {b} نقص {a}، لكن ليس بالنسبة نفسها.'];
const both = l => { const d = new Set(l.map(x => KIND(x)[0])); return d.size > 1 ? 'mix' : [...d][0]; };
const opt = v => Object.entries(Q).map(([k, q]) => `<option value="${k}"${k === v ? ' selected' : ''}>${esc(q[0])}</option>`).join('');

function graph(l) {
  const y1 = l.at(1), P = Array.from({ length: 41 }, (_, i) => { const m = 0.25 + i * 1.75 / 40, y = l.at(m) / y1; return [m, y]; }).filter(p => isFinite(p[1]) && p[1] >= 0), top = Math.min(4, Math.max(1.2, ...P.map(p => p[1])));
  const X = m => 34 + (m - 0.25) / 1.75 * 236, Y = y => 150 - Math.min(y, top) / top * 130, a = l.f.vars[l.ka].name, b = l.f.vars[l.kb].name;
  const el = make(`<div class="rgraph"><svg viewBox="0 0 290 176" role="img" aria-label="منحنى ${esc(a)} مع ${esc(b)}"><path class="ax" d="M34 10V150H280"/><path class="cv" d="M${P.filter(p => p[1] <= top * 1.001).map(p => `${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('L')}"/><path class="gd"/><circle r="6"/><text x="276" y="169" direction="rtl">${esc(b)}</text><text x="40" y="20" direction="rtl" text-anchor="end">${esc(a)}</text></svg><div class="s"></div><p aria-live="polite"></p></div>`);
  const max = isFinite(l.at(2)) && l.at(2) >= 0 ? 2 : 1.1, paint = m => { const y = l.at(m) / y1, ok = isFinite(y); $('circle', el).setAttribute('cx', X(m)); $('circle', el).setAttribute('cy', Y(ok ? y : 0)); $('.gd', el).setAttribute('d', `M34 ${Y(ok ? y : 0)}H${X(m)}V150`); $('p', el).innerHTML = ok ? `${esc(b)} <b dir="ltr">×${num(m)}</b> يجعل ${esc(a)} <b dir="ltr">×${+y.toPrecision(3)}</b>` : 'خارج المدى الممكن.'; };
  $('.s', el).append(slider({ label: 'غيّر ' + b, min: 0.25, max, step: 0.05, value: 1, format: v => '×' + v }, paint)); paint(1);
  return el;
}

function pair(a, b) {
  const L = links(a, b), A = Q[a][0], B = Q[b][0];
  if (a === b) return make('<div class="rel2"><p>اختر كميتين مختلفتين.</p></div>');
  if (!L.length) {
    const c = chain(b, a);
    return make(`<div class="rel2"><p>لا يجمعهما قانون واحد هنا، لكن أحدهما يصل إلى الآخر عبر غيره:</p>${c ? `<p class="chain">${c.map(k => `<b>${esc(Q[k][0])}</b>`).join('<i aria-hidden="true">←</i>')}</p><ul class="rows">${c.slice(1).map((k, i) => `<li><a href="#relations-${k}-${c[i]}"><b>${esc(Q[c[i]][0])} و${esc(Q[k][0])}</b><small>${esc(links(k, c[i])[0].f.name)}</small></a></li>`).join('')}</ul>` : ''}</div>`);
  }
  const el = make(`<div class="rel2">${both(L) === 'mix' ? '<p class="hint">العلاقة تتغير حسب ما يبقى ثابتًا، فاختر الحالة:</p>' : ''}<div class="gtabs" role="group" aria-label="الحالات"></div><div class="rb"></div></div>`), tabs = $('.gtabs', el);
  const show = i => {
    const l = L[i], [cls, kind, say] = KIND(l), rest = Object.entries(l.f.vars).filter(([k]) => k !== l.ka && k !== l.kb).map(([, x]) => x.name.trim()), nm = k => l.f.vars[k].name;
    $$('button', tabs).forEach((x, k) => x.setAttribute('aria-selected', k === i));
    $('.rb', el).innerHTML = `<div class="rtext"><p><b class="kind ${cls}">${kind}</b></p><p class="say3">${esc(say.replace('{b}', nm(l.kb)).replace('{a}', nm(l.ka)))}</p><span class="eq" dir="ltr">${symbol(l.f.vars[l.ka].sym)} = ${html(parse(l.f.eq[l.ka]), k => k === l.kb ? `<mark>${symbol(l.f.vars[k].sym)}</mark>` : symbol(l.f.vars[k].sym))}</span>${rest.length ? `<p class="hint">بشرط ثبات: ${esc(rest.join('، '))}.</p>` : ''}<p class="lk"><a href="#calc-${a}">احسب ${esc(A)}</a></p></div>`;
    $('.rb', el).append(graph(l));
  };
  if (L.length > 1) tabs.append(...L.map((l, i) => { const b2 = make(`<button type="button">${esc(l.f.name)}</button>`); b2.addEventListener('click', () => show(i)); return b2; })); else tabs.remove();
  show(0); return el;
}

/** خريطة: الكمية في الوسط وكل ما يتصل بها حولها. */
function map(a, b) {
  const all = near(a).filter(k => k !== 'cost'), list = all.slice(0, 10), rest = all.slice(10), c = [180, 150];
  const at = i => { const t = -Math.PI / 2 + i * 2 * Math.PI / list.length; return [c[0] + 128 * Math.cos(t), c[1] + 122 * Math.sin(t)]; }, w = t => Math.max(46, t.length * 7.2 + 14);
  const node = (k, x, y, cls) => `<g class="${cls}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><rect x="${-w(Q[k][0]) / 2}" y="-16" width="${w(Q[k][0])}" height="32" rx="16"/><text y="4.500">${esc(Q[k][0])}</text></g>`;
  return make(`<div class="rmap"><svg viewBox="-22 0 404 300" aria-label="ما يرتبط بـ${esc(Q[a][0])}">${list.map((k, i) => { const [x, y] = at(i); return `<path class="${both(links(a, k))}" d="M${c}L${x.toFixed(1)} ${y.toFixed(1)}"/>`; }).join('')}${node(a, ...c, 'ctr')}${list.map((k, i) => `<a href="#relations-${a}-${k}"${k === b ? ' aria-current="true"' : ''}>${node(k, ...at(i), '')}</a>`).join('')}</svg>
    <p class="key"><span class="up">يزيد معه</span><span class="down">ينقص معه</span><span class="mix">حسب الحالة</span></p>${rest.length ? `<p class="hint">ويرتبط أيضًا بـ: ${rest.map(k => `<a href="#relations-${a}-${k}">${esc(Q[k][0])}</a>`).join('، ')}</p>` : ''}</div>`);
}

export default async function (a, b) {
  const things = a === 'things';
  if (!Object.hasOwn(Q, a)) { a = 'I'; b = 'R'; } if (!Object.hasOwn(Q, b)) b = near(a)[0];
  const el = make(`<div>${pageHead({ path: [['#tools', 'الأدوات']], title: 'العلاقات', desc: 'ما علاقة هذا بهذا؟ اختر اثنين لترى أيهما يؤثر في الآخر وكيف.' })}<section><div class="wrap">
    <nav class="tabs3" aria-label="نوع العلاقة"><a href="#relations"${things ? '' : ' aria-current="page"'}>بين الكميات</a><a href="#relations-things"${things ? ' aria-current="page"' : ''}>بين الأشياء</a></nav><div class="host"></div></div></section></div>`), host = $('.host', el);
  if (things) {
    const { items } = await loadRelations();
    host.append(make(`<div class="qa">${items.map(x => `<details><summary><b>${esc(x.a)}</b><i aria-hidden="true">↔</i><b>${esc(x.b)}</b></summary><p>${rich(x.d)}</p>${x.x ? `<p class="hint">${rich(x.x)}</p>` : ''}${x.to ? `<p class="lk"><a href="${x.to[0]}">${esc(x.to[1])}</a></p>` : ''}</details>`).join('')}</div>`));
  } else {
    host.append(make(`<form class="rpick"><label>ما تأثير<select id="rb">${opt(b)}</select></label><label>على<select id="ra">${opt(a)}</select></label><button type="button" class="btn quiet">اعكس</button></form>`), make('<div class="rwrap"></div>'));
    $('.rwrap', host).append(pair(a, b), map(a, b));
    const [sb, sa] = [$('#rb', host), $('#ra', host)], go = (x, y) => { location.hash = `relations-${x}-${y}`; };
    $('form', host).addEventListener('change', () => go(sa.value, sb.value)); $('form button', host).addEventListener('click', () => go(sb.value, sa.value));
  }
  return { el, title: 'العلاقات' };
}
