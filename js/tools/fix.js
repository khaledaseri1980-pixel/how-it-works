// «فيه مشكلة»: الجهاز، ثم العَرَض، ثم الأسباب من الأسهل فحصًا إلى ما يحتاج فنيًا.
import { $, $$, esc, icon, make, rich } from '../ui.js';
import { forgiving, loadFaults, loadLibrary } from '../content.js';
import { chips, glyph } from '../pages/glyph.js';
import { pageHead } from '../pages/parts.js';

const STOP = ['shock', 'burn'];
/** أعراض جهاز: الخاصة به ثم العامة. */
export const symptoms = (F, d) => d === 'h' ? F.home : [...F.devices[d].s, ...F.devices[d].g.map(k => ({ ...F.general[k], k, stop: STOP.includes(k) }))];
const causes = s => `<ol class="checks">${s.c.map(([a, b, k]) => `<li class="${['', 'pro', 'now'][k || 0]}"><div><b>${esc(a)}</b><p>${rich(b)}</p></div>${k === 1 ? '<span class="tagp">فني</span>' : k === 2 ? `<span class="tagp">${icon('warn')}الآن</span>` : ''}</li>`).join('')}</ol>`;

export default async function (d, at) {
  const [F, { items }] = await Promise.all([loadFaults(), loadLibrary('devices')]), home = d === 'h', x = home ? { name: 'تمديدات البيت' } : items[d];
  if (d != null && !x) throw new Error('هذا الجهاز غير موجود في الدليل.');
  const path = [['#tools', 'الأدوات']], title = 'فيه مشكلة؟';
  if (d == null) {
    const cats = [...new Set(items.map(i => i.cat))].map(c => [c, items.flatMap((i, k) => i.cat === c ? [[i, k]] : [])]);
    const el = make(`<div>${pageHead({ path, title, desc: 'اختر الجهاز ثم ما يحدث له، وافحص الأسباب بالترتيب.' })}<section><div class="wrap fix"><ul class="rows"><li><a href="#fix-h"><b>المشكلة في كهرباء البيت نفسها</b><small>انقطاع، قاطع يفصل، مقبس ساخن</small></a></li></ul>
      <label class="fq">أو اكتب ما يحدث<input type="search" placeholder="مثل: لا تصرف، ماء داخل الغرفة" autocomplete="off"></label><ul class="rows found" hidden></ul><div class="pickd"><h2>اختر الجهاز</h2></div></div></section></div>`);
    $('.pickd', el).append(chips('فئات الأجهزة', cats, 'ggrid', ([i, k]) => `<a href="#fix-${k}"><span class="gic">${glyph('devices', k)}</span><b>${esc(i.name)}</b></a>`, 'fix'));
    const all = ['h', ...items.keys()].flatMap(k => symptoms(F, k).map((s, i) => ({ s, href: `#fix-${k}-${i}`, n: k === 'h' ? 'كهرباء البيت' : items[k].name })));
    $('input', el).addEventListener('input', e => {
      const text = a => `${a.n} ${a.s.t} ${a.s.c.map(c => c[0]).join(' ')}`, hit = forgiving(e.target.value, all.map(text)), out = $('.found', el), r = hit.empty ? [] : all.filter(a => hit(text(a))).slice(0, 12);
      out.hidden = hit.empty; $('.pickd', el).hidden = !hit.empty;
      out.innerHTML = r.map(a => `<li><a href="${a.href}"><b>${esc(a.s.t)}</b><small>${esc(a.n)}</small></a></li>`).join('') || '<li class="none">لا نتيجة. اكتب كلمة واحدة، أو امسحها واختر الجهاز.</li>';
    });
    return { el, title };
  }
  const S = symptoms(F, d), i = Math.min(S.length - 1, +(at ?? 0)), s = S[i], stop = s.stop || s.c.some(c => c[2] === 2);
  const el = make(`<div>${pageHead({ path: [...path, ['#fix', title]], title: x.name, desc: 'ماذا يحدث؟' })}<section><div class="wrap fix two2"><nav class="syl" aria-label="الأعراض">${[['في هذا الجهاز', S.filter(q => !q.k)], ['في أي جهاز', S.filter(q => q.k)]].filter(g => g[1].length).map(([t, l], _, g) => `${g.length > 1 ? `<h2>${t}</h2>` : ''}<div>${l.map(q => `<a href="#fix-${d}-${S.indexOf(q)}"${q.stop ? ' class="hz"' : ''}${q === s ? ' aria-current="page"' : ''}>${q.k ? icon(q.k) : ''}<span>${esc(q.t)}</span></a>`).join('')}</div>`).join('')}</nav><div class="ans">${stop ? `<p class="stopnow">${icon('warn')}<b>أوقف استعماله الآن.</b></p>` : ''}<h2>${esc(s.t)}</h2>${stop ? '' : '<p class="hint">من الأسهل فحصًا. افصل القابس أو القاطع قبل أن تلمس أي جزء.</p>'}${causes(s)}
    <p class="lk">${home ? '<a href="#house">كيف تصل الكهرباء إلى الغرف</a>' : `${[8, 14, 15].includes(+d) ? '<a href="#codes">على شاشته رمز؟ ابحث عنه</a>' : ''}<a href="#library-devices-${d}">كيف يعمل ${esc(x.name)}</a>${x.m3 ? `<a href="#lab-3d-${x.m3}">فكّكه ثلاثي الأبعاد</a>` : ''}`}<a href="#safety-work">قبل أن تعمل</a></p></div></div></section></div>`);
  if (at != null) return { el, title: `${x.name}: ${s.t}`, after: () => { if (innerWidth < 1000 && !history.state?.y) $('.ans', el).scrollIntoView({ block: 'start' }); } };
  return { el, title: `${x.name}: ${title}` };
}
