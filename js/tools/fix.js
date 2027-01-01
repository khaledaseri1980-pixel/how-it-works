// «فيه مشكلة»: الجهاز، ثم العَرَض، ثم الأسباب من الأسهل فحصًا إلى ما يحتاج فنيًا.
import { $, $$, esc, icon, make, rich } from '../ui.js';
import { forgiving, loadFaults, loadLibrary } from '../content.js';
import { alarm, rank } from './urgent.js';
import { walk } from './walk.js';
import { chips, glyph } from '../pages/glyph.js';
import { pageHead } from '../pages/parts.js';

// أعراض يعرفها كل أحد، ويُطابق كل منها عناوين الأعراض في كل الأجهزة
export const SIGNS = [['لا يعمل أو يتوقف', /^لا (?:تبدأ|تعمل|يدور|يرن|تدير|يفتح|صوت|صورة|يسجل|يتعرف)|توقف|لا يقلع|ولا (?:تدور|يدور|يبدأ)/], ['صوت غريب', /طقطق|تطن|يطن|طنين|صفير|يصفر|خشخشة/], ['حرارة أو تبريد', /ساخن|تسخ|يسخن|بارد|تبرد|يبرد|فاتر|التبريد|الحرارة/], ['ماء', /ماء باقٍ|تنقط|تسريب ماء|ماء داخل|تصرف|ماء قليل|ينزل ماء|بلا ماء/], ['رائحة أو شرر', /رائحة|دخان|شرر|أسود|وخز/], ['انقطاع أو فصل', /القاطع يفصل|التسرب يفصل|بلا كهرباء|^يفصل بعد/]];
const STOP = ['shock', 'burn'];
// أجهزة يبقى فيها شحنة أو مصدر بعد نزع القابس أو فصل القاطع، فلا يكفي أن يقال «افصل القابس».
export const STORED = /^(Microwave|LED TV|UPS|DC-AC inverter|Inverter air|Split air|Solar panel|Lead-acid|Lithium|Induction|Laser printer)/i;
/** أعراض جهاز: الخاصة به ثم العامة. */
export const symptoms = (F, d) => d === 'h' ? F.home : [...F.devices[d].s, ...F.devices[d].g.map(k => ({ ...F.general[k], k, stop: STOP.includes(k) }))];
const halt = s => s.stop || s.c.some(c => c[2] === 2), HALT = `<p class="stopnow">${icon('warn')}<b>أوقف استعماله الآن.</b></p>`;
const causes = s => `<ol class="checks">${s.c.map(([a, b, k]) => `<li class="${['', 'pro', 'now'][k || 0]}"><div><b>${esc(a)}</b><p>${rich(b)}</p></div>${k === 1 ? '<span class="tagp">فني</span>' : k === 2 ? `<span class="tagp">${icon('warn')}الآن</span>` : ''}</li>`).join('')}</ol>`;

export default async function (d, at) {
  const [F, { items }] = await Promise.all([loadFaults(), loadLibrary('devices')]), home = d === 'h', x = home ? { name: 'تمديدات البيت' } : items[d];
  if (d != null && !x) throw new Error('هذا الجهاز غير موجود في الدليل.');
  const path = [['#tools', 'الأدوات']], title = 'فيه مشكلة؟';
  if (d == null) {
    const cats = [...new Set(items.map(i => i.cat))].map(c => [c, items.flatMap((i, k) => i.cat === c ? [[i, k]] : [])]);
    const el = make(`<div>${pageHead({ path, title, desc: 'اختر الجهاز ثم ما يحدث له، وافحص الأسباب بالترتيب.' })}<section><div class="wrap fix"><ul class="rows"><li><a href="#fix-h"><b>المشكلة في كهرباء البيت نفسها</b><small>انقطاع، قاطع يفصل، مقبس ساخن</small></a></li></ul>
      <label class="fq">أو اكتب ما يحدث<input type="search" placeholder="مثل: لا تصرف، ماء داخل الغرفة" autocomplete="off"></label><div class="signs" role="group" aria-label="العَرَض">${SIGNS.map(([t], i) => `<button type="button" data-i="${i}" aria-pressed="false">${t}</button>`).join('')}</div><div class="alarm" role="alert"></div><ul class="rows found" hidden></ul><div class="pickd"><h2>اختر الجهاز</h2></div></div></section></div>`);
    $('.pickd', el).append(chips('فئات الأجهزة', cats, 'ggrid', ([i, k]) => `<a href="#fix-${k}"><span class="gic">${glyph('devices', k)}</span><b>${esc(i.name)}</b></a>`, 'fix'));
    const all = ['h', ...items.keys()].flatMap(k => symptoms(F, k).map((s, i) => ({ s, href: `#fix-${k}-${i}`, n: k === 'h' ? 'كهرباء البيت' : items[k].name })));
    const signs = $$('.signs button', el);
    signs.forEach(b => b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true', re = SIGNS[b.dataset.i][1], out = $('.found', el);
      signs.forEach(x => x.setAttribute('aria-pressed', x === b && on)); $('input', el).value = ''; $('.alarm', el).innerHTML = ''; out.hidden = !on; $('.pickd', el).hidden = on;
      if (on) out.innerHTML = all.filter(a => !a.s.k && re.test(a.s.t)).map(a => `<li><a href="${a.href}"><b>${esc(a.n)}</b><small>${esc(a.s.t)}</small></a></li>`).join('') + '<li class="none">جهازك ليس هنا؟ أغلق العَرَض بالضغط عليه مرة أخرى، واختر الجهاز.</li>';
    }));
    $('input', el).addEventListener('input', e => {
      signs.forEach(x => x.setAttribute('aria-pressed', false));
      const q = e.target.value, warn = alarm(q), head = a => `${a.n} ${a.s.t}`, text = a => `${head(a)} ${a.s.c.map(c => c[0]).join(' ')}`;
      const hit = forgiving(q, all.map(text)), out = $('.found', el);
      let r = hit.empty ? [] : all.filter(a => hit(text(a)));
      if (!r.length) r = rank(q, all, head, text);
      r = r.slice(0, 12);
      $('.alarm', el).innerHTML = warn ? `<p class="stopnow">${icon('warn')}<b>${esc(warn)}</b></p>` : '';
      out.hidden = hit.empty; $('.pickd', el).hidden = !hit.empty;
      out.innerHTML = r.map(a => `<li><a href="${a.href}"><b>${esc(a.s.t)}</b><small>${esc(a.n)}</small></a></li>`).join('') || '<li class="none">لا نتيجة. اكتب كلمة واحدة، أو امسحها واختر الجهاز.</li>';
    });
    return { el, title };
  }
  const S = symptoms(F, d), i = Math.min(S.length - 1, +at || 0), s = S[i], stop = halt(s), every = at === 'all';
  const el = make(`<div>${pageHead({ path: [...path, ['#fix', title]], title: x.name, desc: 'ماذا يحدث؟' })}<section><div class="wrap fix two2">${!home && STORED.test(x.en) ? `<p class="stopnow">${icon('warn')}<b>فصل القابس لا يكفي هنا: تبقى شحنة أو مصدر قد يصعق. لا تفتح الغلاف.</b></p>` : ''}<nav class="syl" aria-label="الأعراض"><a class="syall" href="#fix-${d}-all"${every ? ' aria-current="page"' : ''}><span>الكل</span></a>${[['في هذا الجهاز', S.filter(q => !q.k)], ['في أي جهاز', S.filter(q => q.k)]].filter(g => g[1].length).map(([t, l], _, g) => `${g.length > 1 ? `<h2>${t}</h2>` : ''}<div>${l.map(q => `<a href="#fix-${d}-${S.indexOf(q)}"${q.stop ? ' class="hz"' : ''}${q === s && !every ? ' aria-current="page"' : ''}>${q.k ? icon(q.k) : ''}<span>${esc(q.t)}</span></a>`).join('')}</div>`).join('')}</nav><div class="ans">${every ? `<h2>كل الأعراض</h2><p class="hint">افصل القابس أو القاطع قبل أن تلمس أي جزء.</p>${S.filter(q => !q.k).map(q => `<section class="cmp1"><h3>${esc(q.t)}</h3>${halt(q) ? HALT : ''}${causes(q)}</section>`).join('')}` : `${stop ? HALT : ''}<h2>${esc(s.t)}</h2>${stop ? '' : '<p class="hint">من الأسهل فحصًا. افصل القابس أو القاطع قبل أن تلمس أي جزء.</p>'}<div class="walkbox">${!stop && s.c.some(c => !c[2]) ? `<button type="button" class="btn hot walkgo">${icon('check')}افحص معي خطوة خطوة</button>` : ''}</div>${causes(s)}`}
    <p class="lk">${home ? '<a href="#house">كيف تصل الكهرباء إلى الغرف</a>' : `${[8, 14, 15].includes(+d) ? '<a href="#codes">على شاشته رمز؟ ابحث عنه</a>' : ''}<a href="#library-devices-${d}">كيف يعمل ${esc(x.name)}</a>${x.m3 ? `<a href="#lab-3d-${x.m3}">فكّكه ثلاثي الأبعاد</a>` : ''}`}<a href="#safety-work">قبل أن تعمل</a></p></div></div></section></div>`);
  $('.walkgo', el)?.addEventListener('click', e => { const w = walk(x.name, s); $('.walkbox', el).replaceChildren(w); $('.checks', el).hidden = true; w.focus({ preventScroll: true }); w.scrollIntoView({ block: 'nearest' }); });
  if (at != null) return { el, title: `${x.name}: ${every ? title : s.t}`, after: () => { if (innerWidth < 1000 && !history.state?.y) $('.ans', el).scrollIntoView({ block: 'start' }); } };
  return { el, title: `${x.name}: ${title}` };
}
