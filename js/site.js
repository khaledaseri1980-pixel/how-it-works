// هيكل الموقع الثابت: شريط التنقل بقوائمه المنسدلة، والتذييل. يُبنى من nav.js ومن فهرس المحتوى.
import { $, $$, choice, esc, icon } from './ui.js';
import { loadNames, sections, topicsIn } from './content.js';
import { DOCK, LIBRARY, SITE } from './nav.js';
import { store } from './store.js';

const WIDE = matchMedia('(min-width:760px)');
const a = (href, text, cls = '') => `<a href="${href}"${cls && ` class="${cls}"`}>${esc(text)}</a>`;
const entry = x => `<a class="mlink" href="${x.href}"><b>${esc(x.title)}</b><span>${esc(x.desc)}</span></a>`;
const topicLinks = (s, n) => `<ul class="msub">${topicsIn(s).slice(0, n).map(t => `<li>${a('#topic-' + t.id, t.title)}</li>`).join('')}</ul>`;
const col = (href, title, body) => `<div class="mcol">${a(href, title, 'mhead')}${body}</div>`;

const PANELS = {
  explore: () => {
    const basics = sections.find(s => s.id === 'basics');
    return `<div class="mgrid six">${sections.filter(s => s !== basics).map(s => col('#section-' + s.id, s.title, topicLinks(s, 3))).join('')}</div>
      <div class="mside">${col('#section-' + basics.id, basics.title, `<p>${esc(basics.desc)}.</p>${topicLinks(basics, 3)}`)}</div>`;
  },
  library: () => `<div class="mgrid four">${LIBRARY.map(k => col(k.href, k.title, `<p>${esc(k.desc)}</p><ul class="msub" data-kind="${k.id}"></ul>`)).join('')}</div>`,
  lab: s => s.pages.map(entry).join(''),
  tools: s => s.pages.map(entry).join(''),
  more: s => `${s.pages.map(entry).join('')}<div class="mrule"></div><button class="mlink" type="button" data-install><b>تثبيت التطبيق</b><span>أضفه إلى شاشتك الرئيسية ليعمل كتطبيق ودون اتصال.</span></button><div class="mtheme"></div>`,
};

/** اختيار المظهر، يظهر في قائمة المزيد وصفحتها والإعدادات. */
export const themeChoice = () => {
  const el = choice('المظهر', [['light', 'نهاري'], ['dark', 'ليلي'], ['', 'حسب الجهاز']], store.setting('theme') || '', v => { store.set('theme', v); dispatchEvent(new CustomEvent('theme', { detail: v })); });
  addEventListener('theme', e => el.set(e.detail));
  return el;
};

export function buildSite() {
  const nav = $('#site'), burger = $('#burger'), top = $('.top');
  nav.innerHTML = `<ul class="menu">${SITE.map(s => s.link ? `<li>${a('#' + s.id, s.title, 'trig')}</li>`
    : `<li class="has${s.mega ? ' mega' : ''}"><button class="trig" type="button" aria-expanded="false" aria-controls="m-${s.id}">${s.title}<svg class="caret" viewBox="0 0 12 8" aria-hidden="true"><path d="M1.500 1.500L6 6l4.500-4.500"/></svg></button>
      <div class="panel" id="m-${s.id}"><div class="pin">${PANELS[s.id](s)}</div>${a('#' + s.id, s.all, 'mall')}</div></li>`).join('')}</ul>`;
  $('.mtheme', nav).append(themeChoice());

  const lis = $$('.has', nav);
  let pinned = null, timer = 0;
  const show = (li, on) => { li.classList.toggle('open', on); $('.trig', li).setAttribute('aria-expanded', on); };
  const only = li => { clearTimeout(timer); lis.forEach(x => show(x, x === li)); if (!li) pinned = null; };
  const drawer = on => { nav.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); burger.setAttribute('aria-label', on ? 'إغلاق القائمة' : 'فتح القائمة'); document.documentElement.classList.toggle('locked', on); };
  const closeAll = () => { only(null); drawer(false); };

  lis.forEach(li => {
    // التمرير بالفأرة يفتح القائمة بعد مهلة قصيرة، والضغط يثبّتها حتى ضغطة أخرى أو Esc
    li.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse' || !WIDE.matches) return;
      clearTimeout(timer); if (pinned && pinned !== li) return;
      timer = setTimeout(() => only(li), lis.some(x => x.classList.contains('open')) ? 60 : 130);
    });
    li.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse' || !WIDE.matches || pinned) return; clearTimeout(timer); timer = setTimeout(() => only(null), 260); });
    $('.trig', li).addEventListener('click', () => {
      const open = li.classList.contains('open');
      if (WIDE.matches && open && pinned !== li) { pinned = li; clearTimeout(timer); return; }
      only(open ? null : li); pinned = open ? null : li;
    });
    li.addEventListener('focusout', e => { if (WIDE.matches && e.relatedTarget && !li.contains(e.relatedTarget) && li.classList.contains('open')) only(null); });
  });
  burger.addEventListener('click', () => { const on = !nav.classList.contains('open'); closeAll(); drawer(on); if (on) only(lis.find(li => $('.trig', li).hasAttribute('aria-current')) || null); });
  document.addEventListener('pointerdown', e => { if (!top.contains(e.target)) closeAll(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { const li = lis.find(x => x.classList.contains('open')), d = nav.classList.contains('open'); if (!li && !d) return; closeAll(); (d ? burger : $('.trig', li)).focus(); }
    const li = e.target.closest?.('.has'); if (!li || !WIDE.matches || !['ArrowDown', 'ArrowUp'].includes(e.key) || e.target.matches('input')) return;
    e.preventDefault(); if (!li.classList.contains('open')) { only(li); pinned = li; }
    const f = $$('.panel a, .panel button', li), i = f.indexOf(document.activeElement); f[Math.max(0, Math.min(f.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))].focus();
  });
  // اختيار أي رابط يغلق القوائم، ورابط الصفحة الحالية يعيدك إلى أعلاها
  top.addEventListener('click', e => { const l = e.target.closest('a, [data-install]'); if (!l) return; closeAll(); if (l.getAttribute('href') === location.hash) scrollTo({ top: 0, behavior: 'smooth' }); });
  WIDE.addEventListener('change', closeAll);

  $('#sitemap').innerHTML = SITE.filter(s => !s.link).map(s => `<div><h2>${a('#' + s.id, s.title)}</h2><ul>${(s.pages || sections.map(x => ({ title: x.title, href: '#section-' + x.id }))).map(x => `<li>${a(x.href, x.title)}</li>`).join('')}</ul></div>`).join('');

  const dock = document.createElement('nav'); dock.className = 'dock'; dock.setAttribute('aria-label', 'تنقل سريع');
  dock.innerHTML = DOCK.map(x => `<a href="#${x.id}">${icon(x.id)}<span>${x.title}</span></a>`).join(''); document.body.append(dock);
  // الضغط على تبويب الصفحة المفتوحة يعيدك إلى أعلاها
  dock.addEventListener('click', e => { if (e.target.closest('a')?.getAttribute('href') === (location.hash || '#home')) scrollTo({ top: 0, behavior: 'smooth' }); });

  // شريط تقدم القراءة وزر الصعود، ولا يظهران إلا في الصفحات الطويلة
  const bar = document.createElement('i'), up = document.createElement('button'); bar.className = 'readbar'; bar.setAttribute('aria-hidden', 'true');
  up.className = 'upbtn'; up.type = 'button'; up.hidden = true; up.setAttribute('aria-label', 'إلى أعلى الصفحة'); up.innerHTML = icon('go'); document.body.append(bar, up);
  up.addEventListener('click', () => { scrollTo({ top: 0, behavior: 'smooth' }); $('#main').focus({ preventScroll: true }); });
  let due = 0; const read = () => { due = 0; const full = document.documentElement.scrollHeight - innerHeight, long = full > 2 * innerHeight; bar.style.transform = `scaleX(${long ? Math.min(1, scrollY / full) : 0})`; up.hidden = !long || scrollY < innerHeight; };
  addEventListener('scroll', () => { due ||= requestAnimationFrame(read); }, { passive: true });

  return hash => {
    closeAll();
    $$('a', dock).forEach((l, i) => DOCK[i].match.test(hash) || (DOCK[i].id === 'more' && !DOCK.some(x => x.match.test(hash))) ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current'));
    $$('.trig', nav).forEach((t, i) => SITE[i].match.test(hash) ? t.setAttribute('aria-current', SITE[i].link ? 'page' : 'true') : t.removeAttribute('aria-current'));
    $$('.panel a, #sitemap a').forEach(l => { const h = l.getAttribute('href').slice(1); l.toggleAttribute('data-here', h === hash || (hash.startsWith('lab-') && h.length > 4 && hash.startsWith(h + '-')) || (/^(fix|calc|relations|read|plate|safety|meter|wiring)$/.test(h) && hash.startsWith(h + '-')) || (/^library-\w+-\d+$/.test(hash) && hash.replace(/-\d+$/, '') === h)); });
  };
}

/** عناصر المكتبة الشائعة في القائمة، تُضاف بعد ظهور الصفحة. */
export async function fillLibraryMenu() {
  const names = await loadNames();
  for (const k of LIBRARY) { $(`[data-kind=${k.id}]`).innerHTML = k.picks.map(i => `<li>${a(`#library-${k.id}-${i}`, names[k.id][i][0])}</li>`).join(''); }
}
